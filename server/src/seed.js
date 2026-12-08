const bcrypt = require('bcryptjs');
const config = require('./config');
const { db, settings } = require('./db');

const y = (v) => Math.round(v * 100);

const TEMP = (hot = true) => ({
  name: '温度', multi: false, required: true,
  items: hot ? [{ name: '冰', price: 0 }, { name: '热', price: 0 }] : [{ name: '冰', price: 0 }],
});
const SWEET = { name: '甜度', multi: false, required: true, items: [{ name: '标准糖', price: 0 }, { name: '少糖', price: 0 }, { name: '不另外加糖', price: 0 }] };
const SHOT = { name: '加料', multi: true, required: false, items: [{ name: '加一份浓缩', price: 500 }] };
const flavor = (a, b) => ({ name: '风味', multi: false, required: true, items: [{ name: a, price: 0 }, { name: b, price: 0 }] });

const MENU = [
  {
    name: '美式', name_en: 'Americano', note: '无奶 · 纯粹咖啡风味',
    items: [
      ['普通美式', 'Classic Americano', 9.9, '经典意式浓缩兑水，干净回甘', ['招牌'], [TEMP(), SHOT]],
      ['气泡美式', 'Sparkling Americano', 9.9, '浓缩撞上气泡水，清爽解腻', [], [TEMP(false), SHOT]],
      ['浓缩液', 'Espresso Shot', 5, '一份意式浓缩，可单点', [], []],
    ],
  },
  {
    name: '果味美式', name_en: 'Fruit-Infused Americanos', note: '仅冰饮 · 无热款',
    items: [
      ['椰青美式', 'Coconut Water Americano', 15.9, '椰青水的清甜托住咖啡的苦', ['人气'], [TEMP(false), SHOT]],
      ['油柑气泡美式', 'Tangerine Sparkling Americano', 13.9, '油柑先涩后甘，气泡加持', [], [TEMP(false)]],
      ['葡萄气泡美式', 'Grape Sparkling Americano', 13.9, '葡萄果香与气泡的夏日组合', [], [TEMP(false)]],
      ['橙子气泡美式', 'Orange Sparkling Americano', 13.9, '鲜橙酸甜，提神又开胃', [], [TEMP(false)]],
      ['苹果鲜萃美式', 'Apple Cold-Brew Americano', 14.9, '苹果汁鲜萃，果味明亮', [], [TEMP(false)]],
      ['苹果茉莉美式', 'Apple Jasmine Americano', 18, '茉莉花香 × 苹果清甜', ['新品'], [TEMP(false)]],
    ],
  },
  {
    name: '拿铁', name_en: 'Lattes', note: '浓缩 × 鲜奶',
    items: [
      ['普通拿铁', 'Classic Latte', 15, '浓缩与鲜奶的经典比例', ['招牌'], [TEMP(), SHOT]],
      ['香草 / 榛果拿铁', 'Vanilla / Hazelnut Latte', 19, '可选香草或榛果风味糖浆', [], [flavor('香草', '榛果'), TEMP(), SWEET, SHOT]],
      ['摩卡 / 焦糖拿铁', 'Mocha / Caramel Latte', 18, '可选摩卡或焦糖风味', [], [flavor('摩卡', '焦糖'), TEMP(), SWEET, SHOT]],
      ['燕麦奶拿铁', 'Oat Milk Latte', 16, '燕麦奶替代牛奶，谷物香更浓', [], [TEMP(), SHOT]],
      ['生椰拿铁', 'Coconut Latte', 18, '生椰乳的绵密椰香', ['人气'], [TEMP(), SHOT]],
      ['丝绒拿铁', 'Velvet Latte', 20, '口感丝滑如绒', [], [TEMP(), SHOT]],
    ],
  },
  {
    name: '无咖啡', name_en: 'Non-Coffee Drinks', note: '不含咖啡因',
    items: [
      ['抹茶拿铁', 'Matcha Latte', 20, '宇治风味抹茶 × 鲜奶', [], [TEMP(), SWEET]],
      ['巧克力', 'Hot Chocolate', 20, '浓郁可可，冷热皆宜', [], [{ name: '温度', multi: false, required: true, items: [{ name: '热', price: 0 }, { name: '冰', price: 0 }] }, SWEET]],
      ['苹果冰奶', 'Iced Apple Milk', 17, '苹果汁与鲜奶的温柔相遇', [], [TEMP(false)]],
    ],
  },
];

function seedAdmin() {
  const { n } = db.prepare('SELECT COUNT(*) n FROM admins').get();
  if (n === 0) {
    if (config.production && (config.admin.password.length < 12 || config.admin.password === 'aplus123456')) {
      throw new Error('首次启动需要设置至少 12 位的管理员密码');
    }
    db.prepare('INSERT INTO admins(username, password_hash) VALUES (?, ?)')
      .run(config.admin.username, bcrypt.hashSync(config.admin.password, 10));
    console.log(`[seed] 已创建管理员 ${config.admin.username}`);
  }
}

function seedMenu() {
  const { n } = db.prepare('SELECT COUNT(*) n FROM categories').get();
  if (n > 0) return;
  db.transaction(() => {
    MENU.forEach((cat, ci) => {
      const cid = db.prepare('INSERT INTO categories(name, name_en, note, sort) VALUES (?,?,?,?)')
        .run(cat.name, cat.name_en, cat.note, ci * 10).lastInsertRowid;
      cat.items.forEach(([name, nameEn, price, desc, tags, options], pi) => {
        db.prepare(`INSERT INTO products(category_id, name, name_en, description, price, tags, options, sort, featured)
          VALUES (?,?,?,?,?,?,?,?,?)`).run(cid, name, nameEn, desc, y(price), JSON.stringify(tags), JSON.stringify(options), pi * 10,
          tags.includes('招牌') || tags.includes('人气') ? 1 : 0);
      });
    });
  })();
  console.log('[seed] 已导入默认菜单');
}

function seedCoupons() {
  const { n } = db.prepare('SELECT COUNT(*) n FROM coupons').get();
  if (n > 0) return;
  const ins = db.prepare(`INSERT INTO coupons(name, type, value, min_amount, per_user, valid_days, claimable, code, description)
    VALUES (?,?,?,?,?,?,?,?,?)`);
  const newbie = ins.run('新人立减 5 元', 'cash', 500, 1500, 1, 14, 0, null, '新用户首次登录自动发放').lastInsertRowid;
  ins.run('满 30 减 6', 'cash', 600, 3000, 1, 7, 1, null, '全场饮品可用');
  ins.run('拿铁 8.8 折', 'discount', 88, 0, 1, 7, 1, null, '全场可用，最高优惠 10 元');
  db.prepare('UPDATE coupons SET max_off = 1000 WHERE type = ?').run('discount');
  settings.set('newbie_coupon_id', newbie);
  console.log('[seed] 已创建示例优惠券');
}

function seed() {
  seedAdmin();
  seedMenu();
  if (!config.production) seedCoupons();
}

module.exports = { seed };

if (require.main === module) seed();
