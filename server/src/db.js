const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { dataDir } = require('./config');

fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'cafe.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  name_en TEXT DEFAULT '',
  note TEXT DEFAULT '',
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  name TEXT NOT NULL,
  name_en TEXT DEFAULT '',
  description TEXT DEFAULT '',
  price INTEGER NOT NULL,              -- 分
  image TEXT DEFAULT '',
  tags TEXT DEFAULT '[]',              -- ["招牌","新品"]
  options TEXT DEFAULT '[]',           -- 规格组，见 services/pricing.js
  status TEXT DEFAULT 'on',            -- on | soldout | off
  sort INTEGER DEFAULT 0,
  featured INTEGER DEFAULT 0,          -- 首页推荐
  sold INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  openid TEXT UNIQUE NOT NULL,
  nickname TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  role TEXT DEFAULT 'customer',        -- customer | staff
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'cash',   -- cash 满减 | discount 折扣
  value INTEGER NOT NULL,              -- cash: 减免金额(分)；discount: 折扣百分比，如 85 = 8.5折
  max_off INTEGER DEFAULT 0,           -- discount 封顶(分)，0 不限
  min_amount INTEGER DEFAULT 0,        -- 使用门槛(分)
  total INTEGER DEFAULT 0,             -- 发放总量，0 不限
  issued INTEGER DEFAULT 0,
  per_user INTEGER DEFAULT 1,          -- 每人限领
  valid_days INTEGER DEFAULT 7,        -- 领取后有效天数（与 end_at 取较早者）
  start_at TEXT DEFAULT NULL,
  end_at TEXT DEFAULT NULL,
  claimable INTEGER DEFAULT 1,         -- 是否出现在领券中心
  code TEXT DEFAULT NULL,              -- 兑换码（可选）
  description TEXT DEFAULT '',
  active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS user_coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  coupon_id INTEGER NOT NULL REFERENCES coupons(id),
  status TEXT DEFAULT 'unused',        -- unused | locked | used
  expires_at TEXT NOT NULL,
  order_id INTEGER DEFAULT NULL,
  used_at TEXT DEFAULT NULL,
  source TEXT DEFAULT 'claim',         -- claim | code | gift | newbie
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT UNIQUE NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'pending', -- pending paid making ready completed cancelled refunded
  subtotal INTEGER NOT NULL,
  discount INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  user_coupon_id INTEGER DEFAULT NULL,
  coupon_name TEXT DEFAULT '',
  pickup_no TEXT DEFAULT NULL,
  remark TEXT DEFAULT '',
  pay_type TEXT DEFAULT '',
  trade_no TEXT DEFAULT '',
  pay_url TEXT DEFAULT '',
  pay_qr TEXT DEFAULT '',
  cancel_reason TEXT DEFAULT '',
  expire_at TEXT,
  paid_at TEXT, making_at TEXT, ready_at TEXT, completed_at TEXT, cancelled_at TEXT, refunded_at TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

CREATE TABLE IF NOT EXISTS refund_attempts (
  order_id INTEGER PRIMARY KEY REFERENCES orders(id),
  state TEXT NOT NULL CHECK (state IN ('pending', 'uncertain')),
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS pickup_notifications (
  order_id INTEGER PRIMARY KEY REFERENCES orders(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  openid TEXT NOT NULL,
  appid TEXT NOT NULL,
  template_id TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'bound' CHECK (state IN ('bound','sending','accepted','failed','unknown','skipped')),
  result_code TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS checkout_requests (
  user_id INTEGER NOT NULL REFERENCES users(id),
  request_id TEXT NOT NULL,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  PRIMARY KEY (user_id, request_id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER,
  name TEXT NOT NULL,
  image TEXT DEFAULT '',
  spec TEXT DEFAULT '',                -- "冰 / 香草 / 加浓缩"
  unit_price INTEGER NOT NULL,
  qty INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pay_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT,
  kind TEXT,                           -- notify | query | create | refund
  ok INTEGER,
  payload TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS shop_hours (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  mode TEXT NOT NULL CHECK (mode IN ('auto', 'paused', 'open')),
  days TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);
`);

// Columns added after the first release; CREATE TABLE IF NOT EXISTS leaves older databases without them.
const productColumns = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
if (!productColumns.includes('featured')) db.exec('ALTER TABLE products ADD COLUMN featured INTEGER DEFAULT 0');

const SETTING_DEFAULTS = {
  shop_name: '阿普拉斯咖啡馆',
  shop_name_en: 'Aplus Café',
  slogan: '一杯好咖啡，从好好等待开始',
  notice: '下单后请留意取餐号，制作完成会在页面提醒～',
  address: '',
  phone: '',
  business_hours: '08:00-20:00',
  is_open: '1',
  pickup_prefix: 'A',
  order_timeout_min: '15',
  newbie_coupon_id: '',
};

const settings = {
  all() {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const out = { ...SETTING_DEFAULTS };
    for (const r of rows) out[r.key] = r.value;
    return out;
  },
  get(key) {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : SETTING_DEFAULTS[key];
  },
  set(key, value) {
    db.prepare('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, value == null ? '' : String(value));
  },
  keys: Object.keys(SETTING_DEFAULTS),
};

/** 本地时间字符串 YYYY-MM-DD HH:mm:ss，与 SQLite datetime('now','localtime') 同格式，可直接比较 */
function now(offsetMs = 0) {
  const d = new Date(Date.now() + offsetMs);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

module.exports = { db, settings, now };
