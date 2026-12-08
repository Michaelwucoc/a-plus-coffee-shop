/* =====================================================
   阿普拉斯咖啡 · 管理后台 v2  —  Vue 3 + Material Design 3
   No build step. Icons: Material Symbols Rounded (subsetted).
   ===================================================== */
const { createApp, reactive, ref, computed, onMounted, onUnmounted, watch, nextTick } = Vue;

/* ---------- Icon map (codepoints from subsetted woff2) ---------- */
const IC = {
  account_balance_wallet: String.fromCodePoint(0xE850),
  account_circle: String.fromCodePoint(0xF20B),
  add: String.fromCodePoint(0xE145),
  add_photo_alternate: String.fromCodePoint(0xE43E),
  admin_panel_settings: String.fromCodePoint(0xEF3D),
  alarm: String.fromCodePoint(0xE855),
  analytics: String.fromCodePoint(0xEF3E),
  apps: String.fromCodePoint(0xE5C3),
  area_chart: String.fromCodePoint(0xE770),
  arrow_back: String.fromCodePoint(0xE5C4),
  arrow_drop_down: String.fromCodePoint(0xE5C5),
  arrow_forward: String.fromCodePoint(0xE5C8),
  attach_money: String.fromCodePoint(0xE227),
  auto_awesome: String.fromCodePoint(0xE65F),
  badge: String.fromCodePoint(0xEA67),
  bar_chart: String.fromCodePoint(0xE26B),
  block: String.fromCodePoint(0xF08C),
  bolt: String.fromCodePoint(0xEA0B),
  bookmark: String.fromCodePoint(0xE8E7),
  call: String.fromCodePoint(0xF0D4),
  campaign: String.fromCodePoint(0xEF49),
  cancel: String.fromCodePoint(0xE888),
  category: String.fromCodePoint(0xE72C),
  celebration: String.fromCodePoint(0xEA65),
  chat: String.fromCodePoint(0xE0C9),
  check: String.fromCodePoint(0xE668),
  check_circle: String.fromCodePoint(0xF0BE),
  chevron_right: String.fromCodePoint(0xE5CC),
  circle: String.fromCodePoint(0xEF4A),
  close: String.fromCodePoint(0xE5CD),
  coffee: String.fromCodePoint(0xEFEF),
  confirmation_number: String.fromCodePoint(0xE638),
  content_copy: String.fromCodePoint(0xE14D),
  credit_card: String.fromCodePoint(0xE8A1),
  currency_exchange: String.fromCodePoint(0xEB70),
  dashboard: String.fromCodePoint(0xE871),
  delete: String.fromCodePoint(0xE92E),
  dinner_dining: String.fromCodePoint(0xEA57),
  do_not_disturb: String.fromCodePoint(0xF08D),
  done: String.fromCodePoint(0xE876),
  done_all: String.fromCodePoint(0xE877),
  download: String.fromCodePoint(0xF090),
  east: String.fromCodePoint(0xF1DF),
  edit: String.fromCodePoint(0xF097),
  emoji_food_beverage: String.fromCodePoint(0xEA1B),
  error: String.fromCodePoint(0xF8B6),
  event_note: String.fromCodePoint(0xE616),
  expand_more: String.fromCodePoint(0xE5CF),
  favorite: String.fromCodePoint(0xE87E),
  filter_list: String.fromCodePoint(0xE152),
  fingerprint: String.fromCodePoint(0xE90D),
  flag: String.fromCodePoint(0xF0C6),
  format_list_bulleted: String.fromCodePoint(0xE241),
  format_list_numbered: String.fromCodePoint(0xE242),
  grain: String.fromCodePoint(0xE3EA),
  grid_view: String.fromCodePoint(0xE9B0),
  group: String.fromCodePoint(0xEA21),
  handshake: String.fromCodePoint(0xEBCB),
  history: String.fromCodePoint(0xE8B3),
  home: String.fromCodePoint(0xE9B2),
  hourglass_top: String.fromCodePoint(0xEA5B),
  image: String.fromCodePoint(0xE3F4),
  info: String.fromCodePoint(0xE88E),
  insights: String.fromCodePoint(0xF092),
  inventory_2: String.fromCodePoint(0xE1A1),
  key: String.fromCodePoint(0xE73C),
  keyboard_arrow_down: String.fromCodePoint(0xE313),
  keyboard_arrow_right: String.fromCodePoint(0xE315),
  keyboard_arrow_up: String.fromCodePoint(0xE316),
  label: String.fromCodePoint(0xE893),
  leaderboard: String.fromCodePoint(0xF20C),
  link: String.fromCodePoint(0xE250),
  list: String.fromCodePoint(0xE896),
  local_cafe: String.fromCodePoint(0xEB44),
  local_drink: String.fromCodePoint(0xE544),
  lock: String.fromCodePoint(0xE899),
  logout: String.fromCodePoint(0xE9BA),
  loyalty: String.fromCodePoint(0xE89A),
  lunch_dining: String.fromCodePoint(0xEA61),
  manage_accounts: String.fromCodePoint(0xF02E),
  menu: String.fromCodePoint(0xE5D2),
  military_tech: String.fromCodePoint(0xEA3F),
  monetization_on: String.fromCodePoint(0xE263),
  money: String.fromCodePoint(0xE57D),
  more_vert: String.fromCodePoint(0xE5D4),
  north: String.fromCodePoint(0xF1E0),
  note_add: String.fromCodePoint(0xE89C),
  notifications: String.fromCodePoint(0xE7F5),
  notifications_active: String.fromCodePoint(0xE7F7),
  open_in_new: String.fromCodePoint(0xE89E),
  payments: String.fromCodePoint(0xEF63),
  pending: String.fromCodePoint(0xEF64),
  percent: String.fromCodePoint(0xEB58),
  person: String.fromCodePoint(0xF0D3),
  person_add: String.fromCodePoint(0xEA4D),
  price_check: String.fromCodePoint(0xF04B),
  qr_code: String.fromCodePoint(0xEF6B),
  qr_code_2: String.fromCodePoint(0xE00A),
  radio_button_checked: String.fromCodePoint(0xE837),
  radio_button_unchecked: String.fromCodePoint(0xE836),
  rate_review: String.fromCodePoint(0xE560),
  receipt: String.fromCodePoint(0xE8B0),
  receipt_long: String.fromCodePoint(0xEF6E),
  redeem: String.fromCodePoint(0xE8F6),
  refresh: String.fromCodePoint(0xE5D5),
  remove: String.fromCodePoint(0xE15B),
  report: String.fromCodePoint(0xF052),
  request_quote: String.fromCodePoint(0xF1B6),
  restaurant_menu: String.fromCodePoint(0xE561),
  safety_check: String.fromCodePoint(0xEBEF),
  save: String.fromCodePoint(0xE161),
  schedule: String.fromCodePoint(0xEFD6),
  search: String.fromCodePoint(0xEF7A),
  security: String.fromCodePoint(0xE32A),
  sell: String.fromCodePoint(0xF05B),
  send: String.fromCodePoint(0xE163),
  sentiment_satisfied: String.fromCodePoint(0xE813),
  settings: String.fromCodePoint(0xE8B8),
  share: String.fromCodePoint(0xE80D),
  shopping_bag: String.fromCodePoint(0xF1CC),
  show_chart: String.fromCodePoint(0xE6E1),
  sort: String.fromCodePoint(0xE164),
  star: String.fromCodePoint(0xF09A),
  star_half: String.fromCodePoint(0xE839),
  store: String.fromCodePoint(0xE8D1),
  storefront: String.fromCodePoint(0xEA12),
  style: String.fromCodePoint(0xE41D),
  sync: String.fromCodePoint(0xE627),
  table_restaurant: String.fromCodePoint(0xEAC6),
  takeout_dining: String.fromCodePoint(0xEA74),
  thumb_up: String.fromCodePoint(0xF577),
  timer: String.fromCodePoint(0xE425),
  toggle_on: String.fromCodePoint(0xE9F6),
  touch_app: String.fromCodePoint(0xE913),
  trending_down: String.fromCodePoint(0xE8E3),
  trending_up: String.fromCodePoint(0xE8E5),
  tune: String.fromCodePoint(0xE429),
  undo: String.fromCodePoint(0xE166),
  update: String.fromCodePoint(0xE923),
  upload: String.fromCodePoint(0xF09B),
  verified: String.fromCodePoint(0xEF76),
  verified_user: String.fromCodePoint(0xF013),
  volume_up: String.fromCodePoint(0xE050),
  warning: String.fromCodePoint(0xF083),
  water_drop: String.fromCodePoint(0xE798),
  wb_sunny: String.fromCodePoint(0xE430),
  widgets: String.fromCodePoint(0xE1BD),
  workspace_premium: String.fromCodePoint(0xE7AF),
  zoom_in: String.fromCodePoint(0xE8FF),
  cancel_ic: String.fromCodePoint(0xE888),
  add_photo: String.fromCodePoint(0xE43E),
  filter: String.fromCodePoint(0xE152),
  account: String.fromCodePoint(0xF20B),
  redeem_ic: String.fromCodePoint(0xE8F6),
};

function ic(name, fill = false) {
  const ch = IC[name] || IC[name.replace(/-/g, '_')] || '?';
  return `<span class="icon${fill ? ' filled' : ''}" aria-hidden="true">${ch}</span>`;
}

/* ---------- Store & helpers ---------- */
const store = reactive({
  token: localStorage.getItem('aplus_admin_token') || '',
  username: localStorage.getItem('aplus_admin_user') || '',
  toast: null,
});

function toast(msg, type = 'info') {
  store.toast = { msg, type };
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { store.toast = null; }, 3000);
}

const API = '/api/admin';

async function api(path, { method = 'GET', body, form, quiet = false } = {}) {
  const headers = { Authorization: `Bearer ${store.token}` };
  let payload = form;
  if (!form && body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  try {
    const res = await fetch(API + path, { method, headers, body: payload });
    const data = await res.json().catch(() => null);
    if (res.status === 401 && path !== '/login') logout();
    if (!res.ok || data?.code !== 0) {
      throw Object.assign(new Error(data?.message || `请求失败（${res.status}）`), { status: res.status });
    }
    return data.data;
  } catch (e) {
    if (!quiet) toast(e.status ? e.message : '连接失败，请稍后重试', 'error');
    throw e;
  }
}

function logout() {
  store.token = '';
  localStorage.removeItem('aplus_admin_token');
  localStorage.removeItem('aplus_admin_user');
}

const yuan = (fen) => (Number(fen || 0) / 100).toFixed(2).replace(/\.00$/, '');
const yuan2 = (fen) => (Number(fen || 0) / 100).toFixed(2);
const toFen = (y) => Math.round(Number(y || 0) * 100);
const md = (s) => (s ? s.slice(5, 16) : '—');
/** Shop calendar date (Asia/Shanghai), offset by whole days, as YYYY-MM-DD. */
const shopDate = (offsetDays = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' })
  .format(new Date(Date.now() + offsetDays * 86400000));
const errorText = (e) => (e && e.status ? e.message : '连接失败，请稍后重试');

/** Download an authenticated file response (CSV export etc.). */
async function download(path, fallbackName) {
  const res = await fetch(API + path, { headers: { Authorization: `Bearer ${store.token}` } });
  if (res.status === 401) logout();
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw Object.assign(new Error(data?.message || `导出失败（${res.status}）`), { status: res.status });
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '')?.[1] || fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const STATUS = {
  pending:   { text: '待支付',  cls: 'status-pending' },
  paid:      { text: '待制作',  cls: 'status-paid' },
  making:    { text: '制作中',  cls: 'status-making' },
  ready:     { text: '待取餐',  cls: 'status-ready' },
  completed: { text: '已完成',  cls: 'status-completed' },
  cancelled: { text: '已取消',  cls: 'status-cancelled' },
  refunded:  { text: '已退款',  cls: 'status-refunded' },
};

const PAY = { alipay: '支付宝', wxpay: '微信支付', qqpay: 'QQ钱包', mock: '模拟支付' };

const couponFace = (c) =>
  c.type === 'discount'
    ? `${(c.value / 10).toFixed(1).replace(/\.0$/, '')}折`
    : `¥${yuan2(c.value)}`;

/* ==================== Login ==================== */
const Login = {
  setup() {
    const f = reactive({ username: '', password: '' });
    const loading = ref(false);
    async function submit() {
      if (!f.username || !f.password) { toast('请输入账号和密码', 'error'); return; }
      loading.value = true;
      try {
        const d = await api('/login', { method: 'POST', body: f });
        store.token = d.token; store.username = d.username;
        localStorage.setItem('aplus_admin_token', d.token);
        localStorage.setItem('aplus_admin_user', d.username);
      } catch { /* snackbar shown */ } finally { loading.value = false; }
    }
    return { f, submit, loading, IC };
  },
  template: `
  <div class="login-page">
    <div class="card-elevated login-card">
      <div class="login-card-inner">
        <div class="login-logo">
          <img class="brand-mark" src="assets/aplus-mark.svg" alt="" />
          <div class="login-logo-text">
            <h1>阿普拉斯咖啡</h1>
            <p>Aplus Café 门店后台</p>
          </div>
        </div>
        <form class="login-fields" @submit.prevent="submit">
          <div class="field">
            <label for="login-user">账号</label>
            <input class="input-outlined" id="login-user" v-model.trim="f.username" autocomplete="username" placeholder="admin" />
          </div>
          <div class="field">
            <label for="login-password">密码</label>
            <input class="input-outlined" id="login-password" v-model="f.password" type="password" autocomplete="current-password" />
          </div>
          <button class="btn btn-filled w-full mt-8" style="height:48px;font-size:15px" :disabled="loading">
            <span class="icon">{{ loading ? IC.sync : IC.arrow_forward }}</span>
            {{ loading ? '登录中…' : '登录后台' }}
          </button>
        </form>
      </div>
    </div>
  </div>`,
};

const HOURS_MODES = { auto: '按每周时段接单', paused: '手动暂停', open: '手动营业' };
const FLOW = {
  paid: { to: 'making', action: '开始制作', icon: IC.hourglass_top, time: 'paidAt', timeLabel: '支付' },
  making: { to: 'ready', action: '完成制作并叫号', icon: IC.local_cafe, time: 'makingAt', timeLabel: '开始' },
  ready: { to: 'completed', action: '确认取餐', icon: IC.notifications_active, time: 'readyAt', timeLabel: '叫号' },
};
const LANES = Object.keys(FLOW);
const oldestFirst = (time) => (a, b) => String(a[time] || a.paidAt).localeCompare(String(b[time] || b.paidAt)) || a.id - b.id;
const scheduleTime = (value) => {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/.test(value)) return value.slice(5, 16).replace('T', ' ');
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(date);
};

/* ==================== Charts ==================== */
/** Clean axis: top value and step from 1/2/2.5/5 × 10^n. */
function niceScale(max, ticks = 4, integer = false) {
  if (!(max > 0)) return { top: ticks, step: 1 };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  let step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  if (integer) step = Math.max(1, Math.round(step));
  return { top: step * Math.ceil(max / step), step };
}
const compact = (v) => (v >= 10000 ? `${+(v / 10000).toFixed(1)}万` : v.toLocaleString('zh-CN'));

/** Single-series column chart with hover tooltip. Items: { key, label, value, tip: { title, value, sub } }. */
const ColumnChart = {
  props: {
    items: { type: Array, default: () => [] }, height: { type: Number, default: 220 }, label: String,
    integer: Boolean, axis: { type: Function, default: compact }, labelEvery: { type: Number, default: 1 }, markLast: Boolean, peakLabel: Function,
  },
  setup(props) {
    const root = ref(null);
    const width = ref(560);
    const hover = ref(-1);
    let observer;
    onMounted(() => {
      observer = new ResizeObserver(([entry]) => { width.value = Math.max(220, Math.floor(entry.contentRect.width)); });
      observer.observe(root.value);
    });
    onUnmounted(() => observer?.disconnect());
    const pad = { l: 44, r: 6, t: 20, b: 26 };
    const geo = computed(() => {
      const items = props.items;
      const max = Math.max(0, ...items.map((item) => item.value));
      const { top, step } = niceScale(max, 4, props.integer);
      const innerW = width.value - pad.l - pad.r;
      const innerH = props.height - pad.t - pad.b;
      const band = items.length ? innerW / items.length : innerW;
      const barW = Math.min(24, Math.max(3, band - Math.max(2, band * 0.36)));
      const base = pad.t + innerH;
      const y = (v) => base - (v / top) * innerH;
      const bars = items.map((item, i) => {
        const yy = y(item.value);
        return { ...item, i, bandX: pad.l + band * i, band, cx: pad.l + band * i + band / 2, x: pad.l + band * i + (band - barW) / 2, y: yy, w: barW, h: base - yy };
      });
      const ticks = [];
      for (let v = 0; v <= top + step / 1000; v += step) ticks.push({ v, y: y(v) });
      const peak = props.peakLabel && max > 0 ? bars.reduce((a, b) => (b.value > a.value ? b : a)) : null;
      return { bars, ticks, base, w: width.value, peak, last: bars.length - 1 };
    });
    // 4px rounded data end, square at the baseline.
    const barPath = (b) => {
      if (b.h <= 0.5) return '';
      const r = Math.min(4, b.w / 2, b.h);
      return `M${b.x},${b.y + b.h}V${b.y + r}Q${b.x},${b.y} ${b.x + r},${b.y}H${b.x + b.w - r}Q${b.x + b.w},${b.y} ${b.x + b.w},${b.y + r}V${b.y + b.h}Z`;
    };
    const showLabel = (b) => (geo.value.last - b.i) % props.labelEvery === 0;
    const tip = computed(() => (hover.value >= 0 ? geo.value.bars[hover.value] : null));
    return { root, geo, hover, pad, barPath, showLabel, tip };
  },
  template: `
  <div class="chart" :class="{ 'has-hover': hover >= 0 }" ref="root" @mouseleave="hover = -1">
    <svg :width="geo.w" :height="height" role="img" :aria-label="label">
      <g aria-hidden="true">
        <g v-for="t in geo.ticks" :key="t.v">
          <line class="chart-grid" :x1="pad.l" :x2="geo.w - pad.r" :y1="t.y" :y2="t.y" />
          <text class="chart-axis" :x="pad.l - 8" :y="t.y + 4" text-anchor="end">{{ axis(t.v) }}</text>
        </g>
        <path v-for="b in geo.bars" :key="b.key" class="chart-bar" :class="{ 'is-hover': hover === b.i, 'is-today': markLast && b.i === geo.last }"
          :d="barPath(b)" :style="{ animationDelay: Math.min(b.i * 16, 400) + 'ms' }" />
        <template v-for="b in geo.bars" :key="'l' + b.key">
          <text v-if="showLabel(b)" class="chart-axis" :x="b.cx" :y="geo.base + 17" text-anchor="middle">{{ b.label }}</text>
        </template>
        <text v-if="geo.peak && hover < 0" class="chart-peak" :x="geo.peak.cx" :y="geo.peak.y - 7" text-anchor="middle">{{ peakLabel(geo.peak) }}</text>
      </g>
      <rect v-for="b in geo.bars" :key="'h' + b.key" class="chart-hit" :x="b.bandX" :y="pad.t - 12" :width="b.band" :height="geo.base - pad.t + 12"
        @mouseenter="hover = b.i" @touchstart.passive="hover = b.i" />
    </svg>
    <div v-if="tip" class="chart-tip" :style="{ left: Math.min(Math.max(tip.cx, 70), geo.w - 70) + 'px', top: tip.y + 'px' }">
      <span>{{ tip.tip.title }}</span><strong>{{ tip.tip.value }}</strong><span v-if="tip.tip.sub">{{ tip.tip.sub }}</span>
    </div>
  </div>`,
};

/** Tiny trend line for KPI tiles (no axes; the tile's number carries the value). */
const Sparkline = {
  props: { values: { type: Array, default: () => [] } },
  setup(props) {
    const shape = computed(() => {
      const v = props.values;
      if (v.length < 2 || !v.some((n) => n > 0)) return null;
      const max = Math.max(...v);
      const pts = v.map((n, i) => [(i / (v.length - 1)) * 92 + 2, 26 - (n / max) * 22]);
      const line = pts.map((p) => p.join(',')).join(' ');
      return { line, area: `M2,28 L${line.replace(/ /g, ' L')} L94,28 Z`, end: pts[pts.length - 1] };
    });
    return { shape };
  },
  template: `
  <svg v-if="shape" class="spark" viewBox="0 0 96 30" aria-hidden="true">
    <path :d="shape.area" fill="var(--accent)" opacity=".1" />
    <polyline :points="shape.line" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    <circle :cx="shape.end[0]" :cy="shape.end[1]" r="3.5" fill="var(--accent)" stroke="#fff" stroke-width="2" />
  </svg>`,
};

/* ==================== Dashboard ==================== */
const orderItemSummary = (o) => o.items.map((i) => i.name + ' ×' + i.qty).join('、');
const WEEKDAY = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const dayLabel = (date) => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;
const weekday = (date) => WEEKDAY[new Date(`${date}T00:00:00+08:00`).getUTCDay()];
const PAY_COLORS = { wxpay: '#1baf7a', alipay: '#2a78d6', qqpay: '#eb6834' };
const PAY_OTHER = '#a39689';

function delta(cur, prev) {
  if (!prev) return cur ? { cls: 'up', text: '新增' } : { cls: 'flat', text: '持平' };
  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct === 0) return { cls: 'flat', text: '持平' };
  return { cls: pct > 0 ? 'up' : 'down', text: `${pct > 0 ? '↑' : '↓'}${Math.abs(pct)}%` };
}

const Dashboard = {
  components: { ColumnChart, Sparkline },
  setup() {
    const d = ref(null);
    const lanes = ref([]);
    const failed = ref(false);
    const toggling = ref(false);
    const metric = ref('revenue');
    const range = ref(14);
    let scheduleVersion = 0;
    let loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      const version = scheduleVersion;
      try {
        const [data, ...orders] = await Promise.all([
          api('/dashboard', { quiet: true }),
          ...LANES.map((key) => api('/orders?status=' + key + '&size=3', { quiet: true })),
        ]);
        d.value = version === scheduleVersion ? data : { ...data, isOpen: d.value.isOpen, schedule: d.value.schedule };
        lanes.value = LANES.map((key, index) => ({ key, ...FLOW[key], ...orders[index] }));
        failed.value = false;
      } catch { failed.value = true; }
      finally { loading = false; }
    }
    async function toggleOpen() {
      if (toggling.value || !d.value) return;
      const mode = d.value.isOpen ? 'paused' : 'open';
      const question = mode === 'paused' ? '现在暂停接单？' : '现在开始接单？';
      if (!confirm(question + ' 此操作将覆盖每周时段，可在营业时间设置中恢复。')) return;
      toggling.value = true;
      try {
        const status = await api('/hours/toggle', { method: 'POST', body: { mode } });
        scheduleVersion++;
        Object.assign(d.value, status);
        toast(status.isOpen ? '已开始接单' : '已暂停接单');
      } catch { /* API reports the error. */ }
      finally { toggling.value = false; }
    }

    const days = computed(() => d.value?.days || []);
    const avg = (row) => (row.orders ? row.revenue / row.orders : 0);
    const kpis = computed(() => {
      if (!d.value) return [];
      const { today, yesterday, newUsers, customers } = d.value;
      const last14 = days.value.slice(-14);
      return [
        { key: 'rev', icon: IC.payments, label: '今日营业额', value: '¥' + yuan(today.revenue), delta: delta(today.revenue, yesterday.revenue), sub: '昨日 ¥' + yuan(yesterday.revenue), spark: last14.map((r) => r.revenue) },
        { key: 'ord', icon: IC.receipt_long, label: '今日已支付订单', value: today.orders, unit: '单', delta: delta(today.orders, yesterday.orders), sub: '昨日 ' + yesterday.orders + ' 单', spark: last14.map((r) => r.orders) },
        { key: 'avg', icon: IC.local_cafe, label: '今日客单价', value: '¥' + yuan2(avg(today)), delta: delta(avg(today), avg(yesterday)), sub: '优惠 ¥' + yuan(today.discount), spark: last14.map(avg) },
        { key: 'cus', icon: IC.group, label: '近 30 天下单顾客', value: customers?.buyers ?? 0, unit: '人', sub: `其中新客 ${customers?.newBuyers ?? 0} 人 · 今日注册 ${newUsers}` },
      ];
    });

    const trend = computed(() => {
      const rows = days.value.slice(-range.value);
      const isRevenue = metric.value === 'revenue';
      const items = rows.map((row) => ({
        key: row.date,
        label: dayLabel(row.date),
        value: isRevenue ? row.revenue / 100 : row.orders,
        tip: { title: `${dayLabel(row.date)} ${weekday(row.date)}`, value: isRevenue ? '¥' + yuan2(row.revenue) : row.orders + ' 单', sub: isRevenue ? row.orders + ' 单' : '¥' + yuan2(row.revenue) },
      }));
      const sum = (list) => list.reduce((total, row) => total + (isRevenue ? row.revenue : row.orders), 0);
      const total = sum(rows);
      const prevRows = days.value.slice(-range.value * 2, -range.value);
      const compare = prevRows.length === range.value ? delta(total, sum(prevRows)) : null;
      return { items, rows, total: isRevenue ? '¥' + yuan(total) : total + ' 单', compare, labelEvery: range.value > 14 ? 5 : range.value > 7 ? 2 : 1 };
    });

    const hourItems = computed(() => {
      const hits = d.value?.hours || [];
      if (!hits.length) return [];
      const first = Math.min(7, ...hits.map((h) => h.h));
      const last = Math.max(21, ...hits.map((h) => h.h));
      const items = [];
      for (let h = first; h <= last; h++) {
        const n = hits.find((row) => row.h === h)?.n || 0;
        items.push({ key: h, label: String(h), value: n, tip: { title: `${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00`, value: n + ' 单', sub: '近 7 天合计' } });
      }
      return items;
    });

    const top = computed(() => {
      const rows = d.value?.top || [];
      const max = Math.max(1, ...rows.map((r) => r.qty));
      return rows.map((r) => ({ ...r, pct: (r.qty / max) * 100 }));
    });

    const payMix = computed(() => {
      const rows = d.value?.payMix || [];
      const total = rows.reduce((sum, r) => sum + r.revenue, 0);
      return rows.map((r) => ({ ...r, name: PAY[r.type] || (r.type === 'unknown' ? '未记录' : r.type), color: PAY_COLORS[r.type] || PAY_OTHER, share: total ? r.revenue / total : 0 }));
    });

    const queue = computed(() => Object.fromEntries(lanes.value.map((lane) => [lane.key, lane.total])));
    let timer;
    onMounted(() => { load(); timer = setInterval(load, 15000); });
    onUnmounted(() => clearInterval(timer));
    return { d, lanes, failed, load, toggling, toggleOpen, metric, range, kpis, trend, hourItems, top, payMix, queue,
      yuan, yuan2, orderItemSummary, scheduleTime, STATUS, HOURS_MODES, IC, compact };
  },
  template: `
  <div class="dash">
    <p v-if="failed" class="inline-alert" role="alert">概览加载失败。<button class="btn btn-text sm" @click="load">重试</button></p>
    <p v-if="!d && !failed" class="muted" role="status">正在读取门店概览…</p>
    <template v-if="d">
      <section class="dash-hero" aria-labelledby="hero-title">
        <div>
          <span class="live-dot" :class="{ 'is-open': d.isOpen }">{{ d.isOpen ? '接单中' : '暂停接单' }}</span>
          <h2 id="hero-title" class="mt-8">{{ d.isOpen ? '门店正在接单' : '门店已暂停接单' }}</h2>
          <div class="dash-hero-meta muted">
            <span v-if="d.schedule?.mode">{{ HOURS_MODES[d.schedule.mode] }}</span>
            <span v-if="!d.isOpen && d.schedule?.nextOpenAt">下次营业 {{ scheduleTime(d.schedule.nextOpenAt) }}</span>
            <span v-else-if="d.isOpen && d.schedule?.nextChangeAt">营业至 {{ scheduleTime(d.schedule.nextChangeAt) }}</span>
            <a class="btn btn-text sm" style="color:#e9a86f" href="#settings/hours">营业时间设置</a>
          </div>
        </div>
        <nav class="dash-queue" aria-label="出餐队列">
          <a class="queue-pill" href="#orders"><strong>{{ queue.paid ?? '–' }}</strong><span>待制作</span></a>
          <a class="queue-pill" href="#orders"><strong>{{ queue.making ?? '–' }}</strong><span>制作中</span></a>
          <a class="queue-pill is-ready" href="#orders"><strong>{{ queue.ready ?? '–' }}</strong><span>待取餐</span></a>
        </nav>
        <div class="dash-hero-actions">
          <button v-if="d.schedule" class="btn btn-outlined" :disabled="toggling" @click="toggleOpen">{{ d.isOpen ? '暂停接单' : '手动开始接单' }}</button>
          <a class="btn btn-outlined" href="/board" target="_blank" rel="noopener">取餐大屏 <span class="icon" aria-hidden="true">{{ IC.open_in_new }}</span></a>
          <a class="btn btn-filled" href="#orders">打开出餐看板</a>
        </div>
      </section>

      <section class="kpi-grid" aria-label="今日关键指标">
        <article v-for="k in kpis" :key="k.key" class="kpi">
          <div class="kpi-label"><span class="icon" aria-hidden="true">{{ k.icon }}</span>{{ k.label }}</div>
          <div class="kpi-value">{{ k.value }}<small v-if="k.unit">{{ k.unit }}</small></div>
          <div class="kpi-foot">
            <span class="kpi-sub"><span v-if="k.delta" class="delta" :class="k.delta.cls" :title="'较昨日'">{{ k.delta.text }}</span> {{ k.sub }}</span>
            <Sparkline v-if="k.spark" :values="k.spark" />
          </div>
        </article>
      </section>

      <div class="dash-row">
        <section class="panel" aria-labelledby="trend-title">
          <div class="panel-head">
            <div>
              <h2 id="trend-title">经营趋势</h2>
              <p>近 {{ range }} 天合计 <strong class="panel-total">{{ trend.total }}</strong>
                <span v-if="trend.compare" class="delta" :class="trend.compare.cls" title="较前一周期">{{ trend.compare.text }}</span></p>
            </div>
            <div class="panel-controls">
              <div class="seg" role="group" aria-label="指标">
                <button :aria-pressed="metric === 'revenue'" @click="metric = 'revenue'">营业额</button>
                <button :aria-pressed="metric === 'orders'" @click="metric = 'orders'">订单数</button>
              </div>
              <div class="seg" role="group" aria-label="时间范围">
                <button v-for="n in [7, 14, 30]" :key="n" :aria-pressed="range === n" @click="range = n">{{ n }} 天</button>
              </div>
            </div>
          </div>
          <ColumnChart :key="metric + range" :items="trend.items" :label-every="trend.labelEvery" mark-last
            :integer="metric === 'orders'" :axis="metric === 'revenue' ? (v) => '¥' + compact(v) : compact" :label="'近 ' + range + ' 天' + (metric === 'revenue' ? '营业额' : '订单数')" />
          <details class="data-details">
            <summary>查看数据表</summary>
            <div class="table-scroll" tabindex="0" role="region" aria-label="经营趋势数据"><table class="data-table report-table">
              <thead><tr><th scope="col">日期</th><th scope="col">订单数</th><th scope="col">营业额</th></tr></thead>
              <tbody><tr v-for="row in trend.rows.slice().reverse()" :key="row.date"><th scope="row">{{ row.date }}</th><td class="tabular">{{ row.orders }}</td><td class="tabular">¥{{ yuan2(row.revenue) }}</td></tr></tbody>
            </table></div>
          </details>
        </section>

        <section class="panel" aria-labelledby="top-title">
          <div class="panel-head"><div><h2 id="top-title">热销商品</h2><p>近 30 天销量排行</p></div></div>
          <ol v-if="top.length" class="rank">
            <li v-for="(row, i) in top" :key="row.name">
              <span class="rank-no">{{ i + 1 }}</span>
              <div style="min-width:0">
                <div class="rank-name" :title="row.name">{{ row.name }}</div>
                <div class="rank-track"><div class="rank-fill" :style="{ width: row.pct + '%', animationDelay: i * 50 + 'ms' }"></div></div>
              </div>
              <span class="rank-val">{{ row.qty }} 杯<small>¥{{ yuan(row.amount) }}</small></span>
            </li>
          </ol>
          <p v-else class="chart-empty">近 30 天还没有销量</p>
        </section>
      </div>

      <div class="dash-row-3">
        <section class="panel" aria-labelledby="hours-chart-title">
          <div class="panel-head"><div><h2 id="hours-chart-title">繁忙时段</h2><p>近 7 天各小时已支付订单，用于安排人手</p></div></div>
          <ColumnChart v-if="hourItems.length" integer :items="hourItems" :height="200" :label-every="2" label="近 7 天各时段订单数" :peak-label="(b) => '高峰 ' + b.value + ' 单'" />
          <p v-else class="chart-empty">近 7 天还没有已支付订单</p>
        </section>
        <section class="panel" aria-labelledby="mix-title">
          <div class="panel-head"><div><h2 id="mix-title">支付方式</h2><p>近 30 天实收占比</p></div></div>
          <template v-if="payMix.length">
            <div class="mix-bar" role="img" :aria-label="payMix.map(m => m.name + ' ' + Math.round(m.share * 100) + '%').join('，')">
              <div v-for="(m, i) in payMix" :key="m.type" class="mix-seg" :style="{ flex: Math.max(m.share, 0.004) + ' 1 0', background: m.color, animationDelay: i * 80 + 'ms' }"></div>
            </div>
            <ul class="mix-legend">
              <li v-for="m in payMix" :key="m.type">
                <span class="mix-swatch" :style="{ background: m.color }" aria-hidden="true"></span>
                <span>{{ m.name }}</span>
                <span class="tabular">{{ m.orders }} 单 · ¥{{ yuan(m.revenue) }}</span>
                <strong>{{ Math.round(m.share * 100) }}%</strong>
              </li>
            </ul>
          </template>
          <p v-else class="chart-empty">近 30 天还没有收款</p>
        </section>
      </div>

      <section class="card-outlined handoff" aria-labelledby="handoff-title">
        <div class="handoff-top">
          <h2 id="handoff-title">出餐队列</h2>
          <a class="btn btn-text sm" href="#orders">全部订单 <span class="icon" aria-hidden="true">{{ IC.chevron_right }}</span></a>
        </div>
        <div class="handoff-grid">
          <section v-for="lane in lanes" :key="lane.key" class="handoff-lane">
            <h3><span class="icon sz18" aria-hidden="true">{{ lane.icon }}</span>{{ STATUS[lane.key].text }}<span class="lane-count tabular">{{ lane.total }}</span></h3>
            <ul v-if="lane.list.length" class="handoff-list">
              <li v-for="o in lane.list" :key="o.id">
                <div class="handoff-order"><a class="handoff-pickup tabular" :href="'#orders/' + o.id" :aria-label="'查看订单 ' + (o.pickupNo || o.orderNo)">{{ o.pickupNo || '#' + o.id }}</a><time>{{ scheduleTime(o[lane.time] || o.paidAt) }}</time></div>
                <p>{{ orderItemSummary(o) }}</p>
              </li>
            </ul>
            <p v-else class="lane-empty">暂无订单</p>
            <p v-if="lane.total > lane.list.length" class="lane-empty">最近 {{ lane.list.length }} 单</p>
          </section>
        </div>
      </section>
    </template>
  </div>`,
};

/* ==================== Order detail dialog ==================== */
const OrderDetail = {
  props: ['id'],
  emits: ['close', 'changed'],
  setup(props, { emit }) {
    const o = ref(null);
    const modal = ref(null);
    const busy = ref(false);
    const actionError = ref('');
    const failed = ref(false);
    async function load() {
      failed.value = false;
      try { o.value = await api(`/orders/${props.id}`); } catch { failed.value = true; }
    }
    async function act(path, body, msg) {
      if (busy.value) return;
      busy.value = true;
      actionError.value = '';
      try {
        await api(`/orders/${props.id}/${path}`, { method: 'POST', body: body || {}, quiet: true });
        toast(msg);
        emit('changed');
        await load();
      } catch (error) { actionError.value = error.message || '操作失败，请重试。'; }
      finally { busy.value = false; }
    }
    function refund(manual) {
      const amount = yuan2(o.value.total);
      const question = manual ? `已在原渠道退回 ¥${amount}？确认后仅更新本地订单。` : `确认通过易支付原路退回 ¥${amount}？`;
      if (confirm(question)) act('refund', { manual }, '已退款');
    }
    const cancelling = ref(false);
    const cancelReason = ref('');
    const CANCEL_REASONS = ['商品已售罄', '顾客要求取消', '门店暂停营业', '商家取消'];
    function startCancel() { cancelReason.value = CANCEL_REASONS[0]; actionError.value = ''; cancelling.value = true; }
    async function confirmCancel() {
      const reason = cancelReason.value.trim();
      if (!reason) { actionError.value = '请填写取消原因，顾客会在订单中看到。'; return; }
      await act('cancel', { reason: reason.slice(0, 60) }, '已取消订单');
      if (!actionError.value) cancelling.value = false;
    }
    function close() { modal.value.close(); emit('close'); }
    onMounted(() => { modal.value.showModal(); load(); });
    return { o, modal, failed, busy, actionError, load, act, refund, cancelling, cancelReason, CANCEL_REASONS, startCancel, confirmCancel, close,
      yuan2, STATUS, PAY, FLOW, IC };
  },
  template: `
  <dialog class="dialog wide order-dialog" ref="modal" aria-labelledby="order-detail-title" @cancel.prevent="!busy && close()" @click.self="!busy && close()">
    <div>
      <div class="dialog-header">
        <h3 id="order-detail-title">
          <span v-if="!o?.pickupNo">订单详情</span>
          <span v-if="o?.pickupNo" style="font-size:28px;font-weight:700;margin-right:10px">{{ o.pickupNo }}</span>
          <span v-if="o" class="status-chip" :class="STATUS[o.status]?.cls">{{ STATUS[o.status]?.text }}</span>
        </h3>
        <button class="icon-btn" aria-label="关闭订单详情" :disabled="busy" @click="close"><span class="icon" aria-hidden="true">{{ IC.close }}</span></button>
      </div>
      <div v-if="!o" class="dialog-body" role="status">{{ failed ? '订单加载失败。' : '正在加载订单…' }} <button v-if="failed" class="btn btn-text sm" @click="load">重试</button></div>
      <div v-else class="dialog-body">
        <p v-if="actionError" class="inline-alert" role="alert">{{ actionError }}</p>
        <fieldset v-if="cancelling" class="cancel-panel" :disabled="busy">
          <legend>取消原因（顾客可见）</legend>
          <div class="cancel-reasons">
            <button v-for="r in CANCEL_REASONS" :key="r" type="button" class="chip" :class="{active: cancelReason === r}" :aria-pressed="cancelReason === r" @click="cancelReason = r">{{ r }}</button>
          </div>
          <input class="input-outlined w-full" v-model="cancelReason" maxlength="60" aria-label="取消原因" @keyup.enter="confirmCancel" />
        </fieldset>
        <dl class="kv-list">
          <dt>订单号</dt><dd class="label-sm muted">{{ o.orderNo }}</dd>
          <dt>顾客</dt><dd>{{ o.user?.nickname || '微信用户' }} <span class="muted">#{{ o.user?.id }}</span> <span v-if="o.user?.phone">· {{ o.user.phone }}</span></dd>
          <dt>商品</dt>
          <dd>
            <div v-for="(i, index) in o.items" :key="index" class="flex gap-8 items-center" style="padding:3px 0">
              <span style="font-weight:600;color:var(--md-primary);min-width:28px">×{{ i.qty }}</span>
              <span>{{ i.name }}</span>
              <span class="muted body-sm">{{ i.spec }}</span>
              <span class="ml-auto tabular muted">¥{{ yuan2(i.unitPrice * i.qty) }}</span>
            </div>
          </dd>
          <dt>金额</dt>
          <dd>
            小计 ¥{{ yuan2(o.subtotal) }}
            <span v-if="o.discount"> − 优惠 ¥{{ yuan2(o.discount) }}（{{ o.couponName }}）</span>
            = <strong>¥{{ yuan2(o.total) }}</strong>
          </dd>
          <dt>备注</dt><dd>{{ o.remark || '—' }}</dd>
          <dt>支付</dt><dd>{{ PAY[o.payType] || o.payType || '—' }} <span class="muted label-sm">{{ o.tradeNo }}</span></dd>
          <dt>进度</dt>
          <dd>
            <div class="timeline">
              <div class="timeline-item"><div class="ts">{{ o.createdAt }}</div>下单</div>
              <div class="timeline-item" v-if="o.paidAt"><div class="ts">{{ o.paidAt }}</div>支付成功 · 取餐号 {{ o.pickupNo }}</div>
              <div class="timeline-item" v-if="o.makingAt"><div class="ts">{{ o.makingAt }}</div>开始制作</div>
              <div class="timeline-item" v-if="o.readyAt"><div class="ts">{{ o.readyAt }}</div>制作完成 · 叫号</div>
              <div class="timeline-item" v-if="o.completedAt"><div class="ts">{{ o.completedAt }}</div>顾客取餐</div>
              <div class="timeline-item" v-if="o.cancelledAt"><div class="ts">{{ o.cancelledAt }}</div>取消：{{ o.cancelReason }}</div>
              <div class="timeline-item" v-if="o.refundedAt"><div class="ts">{{ o.refundedAt }}</div>已退款</div>
            </div>
          </dd>
          <template v-if="o.payLogs?.length">
            <dt>支付日志</dt>
            <dd><pre class="code-block" v-for="l in o.payLogs" :key="l.created_at">[{{ l.created_at }}] {{ l.kind }} {{ l.ok ? '✓' : '✗' }}  {{ l.payload }}</pre></dd>
          </template>
        </dl>
      </div>
      <div v-if="o && cancelling" class="dialog-footer">
        <button class="btn btn-outlined" :disabled="busy" @click="cancelling = false; actionError = ''">返回</button>
        <button class="btn btn-filled btn-error" :disabled="busy" @click="confirmCancel">{{ busy ? '处理中…' : '确认取消订单' }}</button>
      </div>
      <div v-else-if="o" class="dialog-footer">
        <button class="btn btn-filled" :disabled="busy" v-if="['pending','cancelled'].includes(o.status) && o.payType && o.payType !== 'mock'" @click="act('sync',{},'补单成功')">
          <span class="icon">{{ IC.sync }}</span>向易支付查单
        </button>
        <button class="btn btn-text destructive" :disabled="busy" v-if="o.status==='pending'" @click="startCancel">
          <span class="icon">{{ IC.cancel }}</span>取消
        </button>
        <button class="btn btn-text destructive" :disabled="busy" v-if="['paid','making','ready','completed'].includes(o.status)" @click="refund(false)">
          <span class="icon">{{ IC.currency_exchange }}</span>{{ o.payType === 'mock' ? '模拟退款' : '原路退款' }}
        </button>
        <button class="btn btn-text" :disabled="busy" v-if="o.payType !== 'mock' && ['paid','making','ready','completed'].includes(o.status)" @click="refund(true)">登记已退款</button>
        <button class="btn btn-text" :disabled="busy" v-if="o.status==='paid'" @click="act('advance',{to:'ready'},'已叫号')">直接叫号</button>
        <button class="btn btn-filled" :disabled="busy" v-if="FLOW[o.status]" @click="act('advance', { to: FLOW[o.status].to }, FLOW[o.status].action + '成功')">{{ FLOW[o.status].action }}</button>
      </div>
    </div>
  </dialog>`,
};

/* ==================== Orders ==================== */
const Orders = {
  components: { OrderDetail },
  props: { subpage: String },
  setup(props) {
    const mode = ref('board');
    const board = reactive({ paid: [], making: [], ready: [] });
    const q = reactive({ status: 'all', keyword: '', from: '', to: '', page: 1 });
    const list = ref({ total: 0, list: [], paid: null });
    const exporting = ref(false);
    const filterError = ref('');
    const detail = ref(0);
    const boardReady = ref(false);
    const totals = reactive({});
    const listReady = ref(false);
    const loadError = reactive({ board: '', list: '' });
    const actionPending = ref(null);
    let boardRequest = 0;
    let listRequest = 0;
    watch(() => props.subpage, (subpage) => { detail.value = /^\d+$/.test(subpage) ? Number(subpage) : 0; }, { immediate: true });
    function closeDetail() {
      detail.value = 0;
      if (props.subpage) location.hash = 'orders';
    }
    let prevIds = null;

    function beep() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.2].forEach((t) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
          g.gain.setValueAtTime(0.25, ctx.currentTime + t);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.18);
          o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.2);
        });
      } catch { /* ignore */ }
    }

    async function loadBoard() {
      const request = ++boardRequest;
      try {
        const lanes = await Promise.all(LANES.map((key) => api('/orders?status=' + key + '&size=100', { quiet: true })));
        if (request !== boardRequest) return;
        LANES.forEach((key, index) => {
          board[key] = lanes[index].list.slice().sort(oldestFirst(FLOW[key].time));
          totals[key] = lanes[index].total;
        });
        const ids = new Set(board.paid.map((o) => o.id));
        if (prevIds && [...ids].some((id) => !prevIds.has(id))) { beep(); toast('有新订单'); }
        prevIds = ids;
        boardReady.value = true;
        loadError.board = '';
      } catch {
        if (request === boardRequest) loadError.board = '出餐看板加载失败。';
      }
    }

    const filterParams = () => new URLSearchParams({ status: q.status, keyword: q.keyword, from: q.from, to: q.to });
    function validRange() {
      filterError.value = q.from && q.to && q.from > q.to ? '开始日期不能晚于结束日期。' : '';
      return !filterError.value;
    }
    async function loadList() {
      if (!validRange()) return;
      const p = filterParams();
      p.set('page', q.page);
      p.set('size', 20);
      const request = ++listRequest;
      try {
        const result = await api(`/orders?${p}`, { quiet: true });
        if (request !== listRequest) return;
        list.value = result;
        listReady.value = true;
        loadError.list = '';
      } catch {
        if (request === listRequest) loadError.list = '订单列表加载失败。';
      }
    }

    const load = () => mode.value === 'board' ? loadBoard() : loadList();

    async function advance(o) {
      if (actionPending.value !== null) return;
      actionPending.value = o.id;
      try {
        await api(`/orders/${o.id}/advance`, { method: 'POST', body: { to: FLOW[o.status].to } });
        await loadBoard();
      } catch { /* API reports the error. */ } finally { actionPending.value = null; }
    }

    function search() { q.page = 1; loadList(); }
    function preset(days) {
      q.from = days === null ? '' : shopDate(-days);
      q.to = days === null ? '' : shopDate();
      search();
    }
    async function exportCsv() {
      if (exporting.value || !validRange()) return;
      exporting.value = true;
      try {
        await download(`/orders/export?${filterParams()}`, 'orders.csv');
        toast('已导出订单');
      } catch (e) { toast(errorText(e), 'error'); }
      finally { exporting.value = false; }
    }

    watch(mode, load);
    let tmr;
    onMounted(() => { load(); tmr = setInterval(() => mode.value === 'board' && loadBoard(), 8000); });
    onUnmounted(() => clearInterval(tmr));

    const pages = computed(() => Math.max(1, Math.ceil(list.value.total / 20)));
    return { mode, board, q, list, detail, totals, boardReady, listReady, loadError, actionPending, closeDetail, exporting, filterError,
      advance, search, preset, exportCsv, loadList, load, pages, yuan2, scheduleTime, md, LANES, FLOW, STATUS, PAY, IC };

  },
  template: `
  <div>
    <div class="orders-toolbar mb-16">
      <div class="m3-tabs" role="group" aria-label="订单视图">
        <button class="m3-tab" :class="{active: mode==='board'}" :aria-pressed="mode==='board'" @click="mode='board'">
          <span class="icon" aria-hidden="true">{{ IC.grid_view }}</span>出餐看板
        </button>
        <button class="m3-tab" :class="{active: mode==='list'}" :aria-pressed="mode==='list'" @click="mode='list'">
          <span class="icon" aria-hidden="true">{{ IC.format_list_bulleted }}</span>全部订单
        </button>
      </div>
      <a class="btn btn-text sm" href="/board" target="_blank" rel="noopener"><span class="icon" aria-hidden="true">{{ IC.open_in_new }}</span>取餐大屏</a>
    </div>
    <p class="inline-error" v-if="loadError[mode]" role="status">{{ loadError[mode] }}<button class="btn btn-text sm" @click="load">重试</button></p>
    <p class="section-empty" v-else-if="mode==='board' && !boardReady || mode==='list' && !listReady" role="status">正在加载订单…</p>

    <div v-if="mode==='board' && boardReady" class="kanban">
      <section v-for="key in LANES" :key="key" class="kanban-col" :aria-labelledby="'lane-' + key">
        <div class="lane-heading kanban-col-header">
          <span class="icon" aria-hidden="true">{{ FLOW[key].icon }}</span>
          <h2 :id="'lane-' + key">{{ STATUS[key].text }}</h2>
          <span class="lane-count" :aria-label="totals[key] + ' 单'">{{ totals[key] }}</span>
        </div>
        <article class="order-card" v-for="o in board[key]" :key="o.id">
          <div class="order-card-top">
            <h3 class="pickup-no">{{ o.pickupNo || '#' + o.id }}</h3>
            <span class="order-time tabular">{{ FLOW[key].timeLabel }} {{ scheduleTime(o[FLOW[key].time] || o.paidAt) }}</span>
          </div>
          <ul class="order-items">
            <li v-for="(i, index) in o.items" :key="index">
              <span class="qty">{{ i.qty }}×</span>
              <div><span>{{ i.name }}</span><small class="spec" v-if="i.spec">{{ i.spec }}</small></div>
            </li>
          </ul>
          <div class="order-remark" v-if="o.remark">备注：{{ o.remark }}</div>
          <div class="order-actions">
            <button class="btn btn-text sm" :aria-label="o.pickupNo + ' 订单详情'" @click="detail=o.id">详情</button>
            <button class="btn btn-filled sm" :disabled="actionPending !== null" @click="advance(o)">{{ FLOW[key].action }}</button>
          </div>
        </article>
        <p v-if="!board[key].length" class="lane-empty">暂无{{ STATUS[key].text }}订单</p>
        <p v-else-if="totals[key] > board[key].length" class="lane-empty">显示最近 {{ board[key].length }} 单。<button class="btn btn-text sm" @click="q.status=key; q.page=1; mode='list'">查看全部</button></p>
      </section>
    </div>

    <div v-if="mode==='list'">
      <form class="filter-bar search-filters" @submit.prevent="search">
        <select class="input-outlined" aria-label="订单状态" v-model="q.status" @change="search">
          <option value="all">全部状态</option>
          <option v-for="(v,k) in STATUS" :key="k" :value="k">{{ v.text }}</option>
        </select>
        <span class="date-range">
          <input class="input-outlined filter-date" aria-label="下单日期起" type="date" v-model="q.from" :max="q.to || undefined" @change="search" />
          <span aria-hidden="true">至</span>
          <input class="input-outlined filter-date" aria-label="下单日期止" type="date" v-model="q.to" :min="q.from || undefined" @change="search" />
        </span>
        <input class="input-outlined filter-keyword" aria-label="搜索订单" v-model.trim="q.keyword" placeholder="订单号 / 取餐号 / 昵称 / 手机" />
        <button class="btn btn-filled sm" type="submit">搜索</button>
        <button class="btn btn-outlined sm" type="button" :disabled="exporting" @click="exportCsv">
          <span class="icon" aria-hidden="true">{{ exporting ? IC.sync : IC.download }}</span>{{ exporting ? '导出中…' : '导出 CSV' }}
        </button>
      </form>
      <div class="filter-presets" role="group" aria-label="快速选择日期">
        <button type="button" class="chip" :class="{active: q.from === q.to && q.from}" @click="preset(0)">今天</button>
        <button type="button" class="chip" @click="preset(6)">近 7 天</button>
        <button type="button" class="chip" @click="preset(29)">近 30 天</button>
        <button v-if="q.from || q.to" type="button" class="btn btn-text sm" @click="preset(null)">清除日期</button>
      </div>
      <p v-if="filterError" class="inline-alert" role="alert">{{ filterError }}</p>
      <p v-if="listReady && list.paid" class="list-summary" role="status">
        共 {{ list.total }} 单 · 已支付 {{ list.paid.orders }} 单 · 实收 <strong class="tabular">¥{{ yuan2(list.paid.revenue) }}</strong>
        <span v-if="list.paid.discount"> · 优惠 ¥{{ yuan2(list.paid.discount) }}</span>
      </p>
      <div class="card-outlined table-region" v-if="listReady" tabindex="0" role="region" aria-label="订单列表">
        <table class="data-table orders-table">
          <thead><tr>
            <th>取餐号</th><th>下单时间</th><th>顾客</th><th>商品</th><th>实付</th><th>支付方式</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody>
            <tr v-for="o in list.list" :key="o.id">
              <td><strong class="tabular">{{ o.pickupNo || '—' }}</strong></td>
              <td class="muted body-sm">{{ md(o.createdAt) }}</td>
              <td>
                <div>{{ o.user?.nickname || '微信用户' }}</div>
                <div class="muted body-sm">{{ o.user?.phone }}</div>
              </td>
              <td class="body-sm">{{ o.items.map(i => i.name + '×' + i.qty).join(' · ') }}</td>
              <td class="tabular"><strong>¥{{ yuan2(o.total) }}</strong><div class="muted body-sm" v-if="o.discount">优惠 ¥{{ yuan2(o.discount) }}</div></td>
              <td class="muted body-sm">{{ PAY[o.payType] || '—' }}</td>
              <td><span class="status-chip" :class="STATUS[o.status]?.cls">{{ STATUS[o.status]?.text }}</span></td>
              <td><button class="btn btn-text sm" :aria-label="(o.pickupNo || o.orderNo) + ' 订单详情'" @click="detail=o.id">详情</button></td>
            </tr>
          </tbody>
        </table>
        <div class="empty-state" v-if="!list.list.length"><span class="icon">{{ IC.receipt_long }}</span>没有符合条件的订单</div>
        <div class="pager" style="padding:12px 16px" v-if="list.total > 20">
          <span class="page-info">共 {{ list.total }} 条</span>
          <button class="btn btn-outlined sm" :disabled="q.page<=1" @click="q.page--;loadList()">上一页</button>
          <span class="label-md">{{ q.page }} / {{ pages }}</span>
          <button class="btn btn-outlined sm" :disabled="q.page>=pages" @click="q.page++;loadList()">下一页</button>
        </div>
      </div>
    </div>

    <OrderDetail v-if="detail" :key="detail" :id="detail" @close="closeDetail" @changed="load" />
  </div>`,
};

/* ==================== Product editor (side drawer) ==================== */
const PRESETS = {
  温度: { name:'温度', multi:false, required:true, items:[{name:'冰',price:'0'},{name:'热',price:'0'}] },
  甜度: { name:'甜度', multi:false, required:true, items:[{name:'标准糖',price:'0'},{name:'少糖',price:'0'},{name:'不另外加糖',price:'0'}] },
  加料: { name:'加料', multi:true,  required:false, items:[{name:'加一份浓缩',price:'5'}] },
  奶: { name:'奶', multi:false, required:true, items:[{name:'牛奶',price:'0'},{name:'燕麦奶',price:'3'}] },
};
const TAG_PRESETS = ['招牌', '新品', '人气', '推荐', '限定', '季节'];
const PRODUCT_STATES = { on:'在售', soldout:'售罄', off:'下架' };
const MAX_TAGS = 4;
const emptyProduct = () => ({ id:0, categoryId:'', name:'', nameEn:'', description:'', price:'', image:'', tags:[], options:[], status:'on', sort:0, featured:false });
const clone = (v) => JSON.parse(JSON.stringify(v));
const initial = (name) => Array.from(String(name || '').trim())[0] || '?';
const vFocus = { mounted(el, binding) { if (binding.value === false) return; el.focus(); if (el.select) el.select(); } };

const ProductEditor = {
  props: ['value', 'categories'],
  emits: ['close', 'saved', 'remove'],
  directives: { focus: vFocus },
  setup(props, { emit }) {
    const toForm = (v) => ({
      ...emptyProduct(), ...clone(v),
      price: v.price ? yuan(v.price) : '',
      tags: [...(v.tags || [])],
      featured: Boolean(v.featured),
      options: clone(v.options || []).map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, price: yuan(i.price) })) })),
    });
    const f = reactive(toForm(props.value));
    let baseline = JSON.stringify(f);
    const dirty = () => JSON.stringify(f) !== baseline;
    const uploading = ref(false);
    const saving = ref(false);
    const formError = ref('');
    const tagDraft = ref('');
    const dropping = ref(false);

    function close() {
      if (saving.value) return;
      if (dirty() && !confirm('放弃未保存的修改？')) return;
      emit('close');
    }
    function validate() {
      if (!f.name.trim()) return '请填写商品名称。';
      if (!f.categoryId) return '请选择分类。';
      if (!(Number(f.price) > 0)) return '价格必须大于 0。';
      for (const [index, g] of f.options.entries()) {
        const label = g.name || '第 ' + (index + 1) + ' 组规格';
        if (!g.name.trim()) return '第 ' + (index + 1) + ' 组规格缺少名称。';
        const names = g.items.map((i) => i.name.trim()).filter(Boolean);
        if (!names.length) return '「' + label + '」至少需要一个选项。';
        if (new Set(names).size !== names.length) return '「' + label + '」有重复的选项名。';
        if (g.items.some((i) => i.name && !(Number(i.price) >= 0))) return '「' + label + '」的加价不能为负数。';
      }
      if (new Set(f.options.map((g) => g.name.trim())).size !== f.options.length) return '规格组名称不能重复。';
      return '';
    }

    /* image */
    async function uploadFile(file) {
      if (!file || uploading.value) return;
      if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) { formError.value = '请上传 PNG、JPG 或 WebP 图片。'; return; }
      if (file.size > 3 * 1024 * 1024) { formError.value = '图片需在 3MB 以内。'; return; }
      const form = new FormData(); form.append('file', file);
      uploading.value = true; formError.value = '';
      try { f.image = (await api('/upload', { method:'POST', form })).url; }
      catch { /* api shows the error. */ }
      finally { uploading.value = false; }
    }
    function pick(e) { uploadFile(e.target.files[0]); e.target.value = ''; }
    function drop(e) { dropping.value = false; uploadFile(e.dataTransfer.files[0]); }
    function paste(e) {
      const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
      if (item) { e.preventDefault(); uploadFile(item.getAsFile()); }
    }

    /* tags */
    function addTag(text) {
      const t = String(text || '').replace(/[,，\s]+/g, '').slice(0, 8);
      if (!t || f.tags.includes(t)) return;
      if (f.tags.length >= MAX_TAGS) { formError.value = '最多 ' + MAX_TAGS + ' 个标签。'; return; }
      f.tags.push(t);
    }
    function toggleTag(t) { const i = f.tags.indexOf(t); if (i >= 0) f.tags.splice(i, 1); else addTag(t); }
    function commitTag() { addTag(tagDraft.value); tagDraft.value = ''; }
    function tagBackspace() { if (!tagDraft.value && f.tags.length) f.tags.pop(); }

    /* options */
    const hasGroup = (name) => f.options.some((g) => g.name.trim() === name);
    const addGroup = (preset) => f.options.push(clone(preset || { name:'', multi:false, required:true, items:[{name:'',price:'0'}] }));
    function moveGroup(gi, d) {
      const to = gi + d;
      if (to < 0 || to >= f.options.length) return;
      const [g] = f.options.splice(gi, 1); f.options.splice(to, 0, g);
    }
    function setMulti(g, multi) { g.multi = multi; }

    /* preview */
    const base = computed(() => Math.max(0, Number(f.price) || 0));
    const range = computed(() => {
      let min = base.value; let max = base.value;
      for (const g of f.options) {
        const prices = g.items.filter((i) => i.name).map((i) => Math.max(0, Number(i.price) || 0));
        if (!prices.length) continue;
        if (g.multi) max += prices.reduce((a, b) => a + b, 0);
        else { if (g.required) min += Math.min(...prices); max += Math.max(...prices); }
      }
      return { min, max };
    });
    const fmt = (n) => (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
    const previewGroups = computed(() => f.options.filter((g) => g.name).map((g) => ({
      name: g.name,
      hint: g.multi ? (g.required ? '至少选一项' : '可多选') : (g.required ? '单选' : '可选'),
      items: g.items.filter((i) => i.name).map((i, idx) => ({
        name: i.name, extra: Number(i.price) > 0 ? '+¥' + fmt(Number(i.price)) : '', on: !g.multi && g.required && idx === 0,
      })),
    })));
    const catLabel = computed(() => props.categories.find((c) => c.id === f.categoryId)?.name || '');

    /* save */
    async function save(again = false) {
      if (saving.value || uploading.value) return;
      formError.value = validate();
      if (formError.value) return;
      saving.value = true;
      const body = {
        ...f,
        price: toFen(f.price),
        options: f.options.map((g) => ({
          ...g, name: g.name.trim(), items: g.items.filter((i) => i.name.trim()).map((i) => ({ name: i.name.trim(), price: toFen(i.price) })),
        })),
      };
      try {
        if (f.id) await api('/products/' + f.id, { method:'PUT', body, quiet:true });
        else await api('/products', { method:'POST', body, quiet:true });
        toast('「' + f.name + '」已保存');
        if (again) {
          Object.assign(f, toForm({ ...emptyProduct(), categoryId: f.categoryId }));
          baseline = JSON.stringify(f);
        }
        emit('saved', { again });
      } catch (e) { formError.value = errorText(e); }
      finally { saving.value = false; }
    }
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(false); }
      else if (e.key === 'Escape' && !e.defaultPrevented) close();
    }
    onMounted(() => { window.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden'; });
    onUnmounted(() => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; });

    return { f, uploading, saving, formError, tagDraft, dropping, close, pick, drop, paste, toggleTag, commitTag, tagBackspace,
      hasGroup, addGroup, moveGroup, setMulti, range, fmt, previewGroups, catLabel, save, initial,
      PRESETS, TAG_PRESETS, PRODUCT_STATES, MAX_TAGS, IC };
  },
  template: `
  <div class="scrim drawer-scrim" @click.self="close">
    <form class="drawer" role="dialog" aria-modal="true" aria-labelledby="pe-title" @submit.prevent="save(false)" @input="formError=''" @paste="paste">
      <header class="drawer-head">
        <div class="drawer-title">
          <h3 id="pe-title">{{ f.id ? '编辑商品' : '新增商品' }}</h3>
          <span class="muted body-sm">{{ f.id ? (f.name || '未命名') : '填写名称和价格即可上架，其余都可以之后再补' }}</span>
        </div>
        <button type="button" class="icon-btn" aria-label="关闭" :disabled="saving" @click="close"><span class="icon">{{ IC.close }}</span></button>
      </header>

      <div class="drawer-body">
        <fieldset class="pe-form" :disabled="saving">
          <!-- 1 basics -->
          <section class="pe-sec">
            <div class="pe-sec-head"><span class="pe-step">1</span><div><h4>基本信息</h4><p>顾客在菜单里看到的名称、价格和介绍</p></div></div>
            <div class="pe-basic">
              <div class="pe-drop" :class="{over: dropping, has: f.image}" @dragover.prevent="dropping=true" @dragleave="dropping=false" @drop.prevent="drop">
                <img v-if="f.image" :src="f.image" alt="商品图片预览" />
                <div v-else class="pe-drop-empty">
                  <span class="icon">{{ IC.add_photo_alternate }}</span>
                  <strong>拖入图片</strong><small>或点击上传 / 直接粘贴</small>
                </div>
                <label class="pe-drop-hit" :aria-label="f.image ? '更换图片' : '上传图片'">
                  <input type="file" accept="image/png,image/jpeg,image/webp" hidden @change="pick" />
                </label>
                <div v-if="uploading" class="pe-drop-busy"><span class="icon spin">{{ IC.sync }}</span>上传中…</div>
                <div v-if="f.image && !uploading" class="pe-drop-tools">
                  <span class="pe-drop-tip"><span class="icon">{{ IC.upload }}</span>更换</span>
                  <button type="button" class="pe-drop-remove" @click.stop="f.image=''" aria-label="移除图片"><span class="icon">{{ IC.delete }}</span></button>
                </div>
              </div>
              <div class="pe-basic-fields">
                <label class="field">商品名称 *<input class="input-outlined pe-name" v-model.trim="f.name" maxlength="30" placeholder="如：生椰拿铁" v-focus="!f.id" /></label>
                <label class="field">英文名<input class="input-outlined" v-model.trim="f.nameEn" maxlength="60" placeholder="Coconut Latte（英文界面显示）" lang="en" /></label>
                <label class="field">价格 *
                  <span class="pe-price"><span>¥</span><input class="input-outlined" v-model="f.price" type="number" step="0.01" min="0.01" inputmode="decimal" placeholder="0.00" /></span>
                </label>
              </div>
            </div>
            <div class="field mt-16">
              <span class="field-label">分类 *</span>
              <div class="pe-choice" role="radiogroup" aria-label="分类">
                <button v-for="c in categories" :key="c.id" type="button" class="chip" :class="{active: f.categoryId===c.id}" role="radio" :aria-checked="f.categoryId===c.id" @click="f.categoryId=c.id">{{ c.name }}</button>
              </div>
            </div>
            <label class="field mt-16">一句话介绍
              <textarea class="input-outlined pe-desc" v-model="f.description" maxlength="60" rows="2" placeholder="如：生椰乳的绵密椰香，冰饮更好喝"></textarea>
              <small class="pe-count">{{ f.description.length }}/60</small>
            </label>
          </section>

          <!-- 2 tags -->
          <section class="pe-sec">
            <div class="pe-sec-head"><span class="pe-step">2</span><div><h4>标签</h4><p>显示在商品名下方，最多 {{ MAX_TAGS }} 个；第一个会出现在首页推荐卡片上</p></div></div>
            <div class="pe-choice">
              <button v-for="t in TAG_PRESETS" :key="t" type="button" class="chip" :class="{active: f.tags.includes(t)}" :aria-pressed="f.tags.includes(t)" @click="toggleTag(t)">{{ f.tags.includes(t) ? '✓ ' : '+ ' }}{{ t }}</button>
            </div>
            <div class="pe-tagbox">
              <span v-for="(t, i) in f.tags" :key="t" class="tag-chip primary pe-tag">{{ t }}<button type="button" :aria-label="'移除标签 ' + t" @click="f.tags.splice(i,1)">×</button></span>
              <input v-if="f.tags.length < MAX_TAGS" v-model="tagDraft" maxlength="8" placeholder="自定义标签，回车添加" aria-label="自定义标签"
                @keydown.enter.prevent="commitTag" @keydown.backspace="tagBackspace" @blur="commitTag" />
            </div>
          </section>

          <!-- 3 options -->
          <section class="pe-sec">
            <div class="pe-sec-head"><span class="pe-step">3</span><div><h4>规格</h4><p>没有规格的商品，顾客点「+」直接加入购物袋</p></div></div>
            <div class="pe-presets">
              <span class="muted body-sm">常用：</span>
              <button v-for="(p,k) in PRESETS" :key="k" type="button" class="chip" :disabled="hasGroup(k)" @click="addGroup(p)">{{ hasGroup(k) ? '✓ ' : '+ ' }}{{ k }}</button>
              <button type="button" class="chip" @click="addGroup()"><span class="icon">{{ IC.add }}</span>自定义</button>
            </div>
            <div v-if="!f.options.length" class="pe-empty-opt">暂无规格</div>
            <div class="pe-group" v-for="(g, gi) in f.options" :key="gi">
              <div class="pe-group-head">
                <input class="input-outlined pe-group-name" v-model="g.name" placeholder="规格名，如 温度" :aria-label="'第 ' + (gi+1) + ' 组规格名称'" />
                <div class="seg" role="group" aria-label="选择方式">
                  <button type="button" :aria-pressed="!g.multi" @click="setMulti(g,false)">单选</button>
                  <button type="button" :aria-pressed="g.multi" @click="setMulti(g,true)">多选</button>
                </div>
                <label class="switch"><input type="checkbox" v-model="g.required" /><span></span>必选</label>
                <div class="pe-group-tools">
                  <button type="button" class="icon-btn" :disabled="gi===0" aria-label="上移" @click="moveGroup(gi,-1)"><span class="icon">{{ IC.keyboard_arrow_up }}</span></button>
                  <button type="button" class="icon-btn" :disabled="gi===f.options.length-1" aria-label="下移" @click="moveGroup(gi,1)"><span class="icon">{{ IC.keyboard_arrow_down }}</span></button>
                  <button type="button" class="icon-btn danger" :aria-label="'删除规格组 ' + (g.name || gi + 1)" @click="f.options.splice(gi,1)"><span class="icon">{{ IC.delete }}</span></button>
                </div>
              </div>
              <div class="pe-items">
                <div class="pe-item" v-for="(it, ii) in g.items" :key="ii">
                  <input class="input-outlined" v-model="it.name" placeholder="选项名" :aria-label="'选项 ' + (ii+1)" />
                  <span class="pe-plus"><span>+¥</span><input class="input-outlined" v-model="it.price" type="number" step="0.01" min="0" placeholder="0" aria-label="加价（元）" /></span>
                  <button type="button" class="icon-btn" aria-label="删除选项" :disabled="g.items.length===1" @click="g.items.splice(ii,1)"><span class="icon sz18">{{ IC.close }}</span></button>
                </div>
                <button type="button" class="btn btn-text sm" @click="g.items.push({name:'',price:'0'})"><span class="icon">{{ IC.add }}</span>添加选项</button>
              </div>
            </div>
          </section>

          <!-- 4 listing -->
          <section class="pe-sec">
            <div class="pe-sec-head"><span class="pe-step">4</span><div><h4>上架设置</h4><p>售罄会显示但不能下单；下架后顾客看不到</p></div></div>
            <div class="pe-listing">
              <div class="field">
                <span class="field-label">销售状态</span>
                <div class="seg seg-lg" role="radiogroup" aria-label="销售状态">
                  <button v-for="(t,k) in PRODUCT_STATES" :key="k" type="button" role="radio" :aria-checked="f.status===k" :aria-pressed="f.status===k" @click="f.status=k">{{ t }}</button>
                </div>
              </div>
              <label class="pe-feature" :class="{on: f.featured}">
                <input type="checkbox" v-model="f.featured" />
                <span class="icon" :class="{filled: f.featured}">{{ IC.star }}</span>
                <span><strong>首页推荐</strong><small>出现在小程序首页「店长推荐」</small></span>
              </label>
              <label class="field pe-sort">排序<input class="input-outlined" v-model.number="f.sort" type="number" /><small class="muted">越小越靠前</small></label>
            </div>
          </section>
        </fieldset>

        <!-- live preview -->
        <aside class="pe-preview" aria-label="小程序预览">
          <div class="pe-preview-label"><span class="icon">{{ IC.touch_app }}</span>小程序预览</div>
          <div class="phone">
            <div class="phone-cat">{{ catLabel || '分类' }}</div>
            <div class="phone-drink" :class="{soldout: f.status==='soldout'}">
              <div class="phone-photo"><img v-if="f.image" :src="f.image" alt="" /><span v-else>{{ initial(f.name || '品') }}</span></div>
              <div class="phone-body">
                <div class="phone-name">{{ f.name || '商品名称' }}</div>
                <div v-if="f.nameEn" class="phone-sub">{{ f.nameEn }}</div>
                <div v-if="f.description" class="phone-desc">{{ f.description }}</div>
                <div v-if="f.tags.length" class="phone-tags"><span v-for="t in f.tags" :key="t">{{ t }}</span></div>
                <div class="phone-foot">
                  <span class="phone-price"><small>¥</small>{{ fmt(range.min) }}<small v-if="range.max > range.min" class="phone-from"> 起</small></span>
                  <span v-if="f.status==='soldout'" class="phone-out">已售罄</span>
                  <span v-else class="phone-add" :class="{one: !previewGroups.length}">{{ previewGroups.length ? '选规格' : '+' }}</span>
                </div>
              </div>
            </div>
            <div v-if="previewGroups.length" class="phone-sheet">
              <div v-for="g in previewGroups" :key="g.name" class="phone-group">
                <div class="phone-group-name">{{ g.name }}<small>{{ g.hint }}</small></div>
                <div class="phone-chips"><span v-for="i in g.items" :key="i.name" :class="{on: i.on}">{{ i.name }}<em v-if="i.extra">{{ i.extra }}</em></span></div>
              </div>
            </div>
            <div v-if="f.featured" class="phone-home">
              <div class="phone-home-title">首页 · 店长推荐</div>
              <div class="phone-pick">
                <div class="phone-pick-photo"><img v-if="f.image" :src="f.image" alt="" /><span v-else>{{ initial(f.name || '品') }}</span><em v-if="f.tags[0]">{{ f.tags[0] }}</em></div>
                <div class="phone-pick-name">{{ f.name || '商品名称' }}</div>
                <div class="phone-pick-price">¥{{ fmt(range.min) }}</div>
              </div>
            </div>
            <div v-if="f.status==='off'" class="phone-off"><span class="icon">{{ IC.block }}</span>已下架，顾客看不到这款商品</div>
          </div>
          <p class="pe-preview-note" v-if="range.max > range.min">价格区间 ¥{{ fmt(range.min) }} – ¥{{ fmt(range.max) }}（含规格加价）</p>
        </aside>
      </div>

      <footer class="drawer-foot">
        <p v-if="formError" class="inline-alert footer-alert" role="alert">{{ formError }}</p>
        <button v-if="f.id" type="button" class="btn btn-text destructive" :disabled="saving" @click="$emit('remove', f)"><span class="icon">{{ IC.delete }}</span>删除商品</button>
        <span class="drawer-hint muted body-sm">⌘/Ctrl + S 保存</span>
        <button type="button" class="btn btn-outlined" :disabled="saving" @click="close">取消</button>
        <button v-if="!f.id" type="button" class="btn btn-tonal" :disabled="saving || uploading" @click="save(true)">保存并继续添加</button>
        <button class="btn btn-filled" :disabled="saving || uploading"><span class="icon">{{ saving ? IC.sync : IC.save }}</span>{{ saving ? '保存中…' : '保存' }}</button>
      </footer>
    </form>
  </div>`,
};

/* ==================== Products ==================== */
const Products = {
  components: { ProductEditor },
  directives: { focus: vFocus },
  setup() {
    const cats = ref([]);
    const list = ref([]);
    const curCat = ref(0);
    const status = ref('');
    const keyword = ref('');
    const editing = ref(null);
    const catEdit = ref(null);
    const loading = ref(true);
    const loadError = ref('');
    const busy = reactive({});
    const catBusy = ref(false);
    const catError = ref('');
    const priceEdit = ref(null);
    const dragId = ref(0);
    const states = PRODUCT_STATES;
    const norm = (name) => String(name || '').normalize('NFKC').trim().toLowerCase();
    const query = computed(() => norm(keyword.value));
    const selectedCat = computed(() => cats.value.find((c) => c.id === curCat.value));
    const inCat = computed(() => list.value.filter((p) => !curCat.value || p.categoryId === curCat.value));
    const counts = computed(() => {
      const c = { '': inCat.value.length, on: 0, soldout: 0, off: 0, featured: 0 };
      inCat.value.forEach((p) => { c[p.status] += 1; if (p.featured) c.featured += 1; });
      return c;
    });
    const catCount = (id) => list.value.filter((p) => p.categoryId === id).length;
    const featuredTotal = computed(() => list.value.filter((p) => p.featured && p.status !== 'off').length);
    const shown = computed(() => inCat.value.filter((p) =>
      (!status.value || (status.value === 'featured' ? p.featured : p.status === status.value)) &&
      (!query.value || [p.name, p.nameEn].some((n) => norm(n).includes(query.value)))
    ));
    const filtered = computed(() => Boolean(status.value || query.value));
    const canReorder = computed(() => Boolean(curCat.value && !filtered.value));
    const catName = (id) => cats.value.find((c) => c.id === id)?.name || '未分类';

    function reset() { status.value = ''; keyword.value = ''; }
    async function load() {
      loading.value = true; loadError.value = '';
      try {
        [cats.value, list.value] = await Promise.all([api('/categories', { quiet:true }), api('/products', { quiet:true })]);
        if (curCat.value && !selectedCat.value) curCat.value = 0;
      } catch (e) { loadError.value = errorText(e); }
      finally { loading.value = false; }
    }

    async function patch(p, body, message) {
      if (busy[p.id]) return false;
      busy[p.id] = true;
      try {
        Object.assign(p, await api('/products/' + p.id, { method:'PATCH', body }));
        if (message) toast(message);
        return true;
      } catch { return false; /* api displays the error. */ }
      finally { delete busy[p.id]; }
    }
    const setStatus = (p, next) => next !== p.status &&
      patch(p, { status: next }, '「' + p.name + '」' + (next === 'on' ? '已恢复在售' : '已' + states[next]));
    const toggleFeatured = (p) => patch(p, { featured: !p.featured }, p.featured ? '已取消首页推荐' : '「' + p.name + '」已加入首页推荐');
    function startPrice(p) { priceEdit.value = { id: p.id, value: yuan(p.price) }; }
    async function savePrice(p) {
      const edit = priceEdit.value;
      if (!edit || edit.id !== p.id) return;
      priceEdit.value = null;
      const fen = toFen(edit.value);
      if (fen === p.price) return;
      if (!(fen > 0)) { toast('价格必须大于 0', 'error'); return; }
      await patch(p, { price: fen }, '「' + p.name + '」改为 ¥' + yuan2(fen));
    }

    function newProduct() {
      if (!cats.value.length) { openCat(); return; }
      editing.value = { ...emptyProduct(), categoryId: curCat.value || cats.value[0].id };
    }
    function duplicate(p) {
      editing.value = { ...clone(p), id: 0, name: p.name + '（副本）', featured: false, sort: p.sort + 1 };
    }
    function onSaved({ again }) { if (!again) editing.value = null; load(); }
    async function remove(p) {
      if (busy[p.id] || !confirm('删除「' + p.name + '」？此操作不能撤销；只想暂停售卖可以选择「下架」。')) return;
      busy[p.id] = true;
      try {
        await api('/products/' + p.id, { method:'DELETE' });
        toast('已删除「' + p.name + '」');
        if (editing.value && editing.value.id === p.id) editing.value = null;
        await load();
      } catch { /* api displays the error. */ }
      finally { delete busy[p.id]; }
    }

    /* drag to reorder within one category */
    function dragStart(p, e) {
      if (!canReorder.value) { e.preventDefault(); return; }
      dragId.value = p.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(p.id));
    }
    function dragOver(p) {
      if (!dragId.value || dragId.value === p.id) return;
      const arr = list.value;
      const from = arr.findIndex((x) => x.id === dragId.value);
      const to = arr.findIndex((x) => x.id === p.id);
      if (from < 0 || to < 0) return;
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
    }
    async function dragEnd() {
      if (!dragId.value) return;
      dragId.value = 0;
      const items = list.value.filter((p) => p.categoryId === curCat.value);
      try {
        await api('/products/reorder', { method:'POST', body: { ids: items.map((p) => p.id) } });
        items.forEach((p, i) => { p.sort = (i + 1) * 10; });
        toast('排序已保存，小程序菜单同步更新');
      } catch { await load(); }
    }

    /* categories */
    function openCat(c) {
      catError.value = '';
      catEdit.value = c ? { ...c } : { name:'', name_en:'', note:'', sort: (cats.value.length + 1) * 10 };
    }
    async function changeCat(deleting) {
      if (catBusy.value) return;
      const c = catEdit.value;
      if (!deleting && !c.name.trim()) { catError.value = '请填写分类名称'; return; }
      if (deleting && !confirm('删除分类「' + c.name + '」？')) return;
      catBusy.value = true; catError.value = '';
      try {
        const path = c.id ? '/categories/' + c.id : '/categories';
        if (deleting) await api(path, { method:'DELETE', quiet:true });
        else {
          const saved = await api(path, { method: c.id ? 'PUT' : 'POST', body: c, quiet:true });
          if (!c.id && saved?.id) curCat.value = saved.id;
        }
        catEdit.value = null;
        toast(deleting ? '分类已删除' : '分类已保存');
        await load();
      } catch (e) { catError.value = errorText(e); }
      finally { catBusy.value = false; }
    }

    onMounted(load);
    return { cats, list, curCat, selectedCat, status, keyword, shown, counts, catCount, featuredTotal, filtered, canReorder,
      editing, catEdit, loading, loadError, busy, catBusy, catError, priceEdit, dragId, states,
      load, reset, catName, setStatus, toggleFeatured, startPrice, savePrice, newProduct, duplicate, onSaved, remove,
      dragStart, dragOver, dragEnd, openCat, changeCat, yuan2, initial, IC };
  },
  template: `
  <div class="pm">
    <aside class="pm-cats" aria-label="商品分类">
      <div class="pm-cats-head"><span>分类</span>
        <button class="icon-btn" title="新增分类" aria-label="新增分类" :disabled="loading || !!loadError" @click="openCat()"><span class="icon">{{ IC.add }}</span></button>
      </div>
      <div class="pm-cat-list" role="tablist" aria-orientation="vertical">
        <button class="pm-cat" role="tab" :aria-selected="curCat===0" :class="{active: curCat===0}" @click="curCat=0">
          <span class="icon">{{ IC.grid_view }}</span><span class="pm-cat-name">全部商品</span><span class="pm-cat-n">{{ list.length }}</span>
        </button>
        <div v-for="c in cats" :key="c.id" class="pm-cat-row">
          <button class="pm-cat" role="tab" :aria-selected="curCat===c.id" :class="{active: curCat===c.id}" @click="curCat=c.id">
            <span class="pm-cat-dot" aria-hidden="true"></span><span class="pm-cat-name">{{ c.name }}</span><span class="pm-cat-n">{{ catCount(c.id) }}</span>
          </button>
          <button class="icon-btn pm-cat-edit" :aria-label="'编辑分类 ' + c.name" title="编辑分类" @click="openCat(c)"><span class="icon sz18">{{ IC.edit }}</span></button>
        </div>
      </div>
      <button class="btn btn-text sm pm-cat-add" :disabled="loading || !!loadError" @click="openCat()"><span class="icon">{{ IC.add }}</span>新增分类</button>
    </aside>

    <section class="pm-main" :aria-busy="loading">
      <div class="pm-head">
        <div class="pm-title">
          <h2>{{ selectedCat ? selectedCat.name : '全部商品' }}</h2>
          <span v-if="selectedCat?.name_en" class="muted" lang="en">{{ selectedCat.name_en }}</span>
          <span v-if="selectedCat?.note" class="tag-chip secondary">{{ selectedCat.note }}</span>
          <button v-if="selectedCat" class="btn btn-text sm" @click="openCat(selectedCat)"><span class="icon">{{ IC.edit }}</span>编辑分类</button>
        </div>
        <button class="btn btn-filled" :disabled="loading || !!loadError" @click="newProduct"><span class="icon">{{ IC.add }}</span>新增商品</button>
      </div>

      <div class="pm-toolbar">
        <div class="menu-search">
          <span class="icon" aria-hidden="true">{{ IC.search }}</span>
          <input class="input-outlined" v-model="keyword" type="search" aria-label="搜索商品" placeholder="搜索中文或英文品名" />
        </div>
        <div class="seg pm-filter" role="group" aria-label="按状态筛选">
          <button :aria-pressed="status===''" @click="status=''">全部 <b>{{ counts[''] }}</b></button>
          <button :aria-pressed="status==='on'" @click="status='on'">在售 <b>{{ counts.on }}</b></button>
          <button :aria-pressed="status==='soldout'" @click="status='soldout'">售罄 <b>{{ counts.soldout }}</b></button>
          <button :aria-pressed="status==='off'" @click="status='off'">下架 <b>{{ counts.off }}</b></button>
          <button :aria-pressed="status==='featured'" @click="status='featured'"><span class="icon filled pm-star-ic">{{ IC.star }}</span>推荐 <b>{{ counts.featured }}</b></button>
        </div>
      </div>
      <p class="pm-hint">
        <span class="icon">{{ IC.info }}</span>
        <template v-if="canReorder">拖动卡片调整顺序，小程序菜单会按此顺序显示。</template>
        <template v-else>点击图片编辑详情 · 点击价格直接改价 · 点 ★ 设为首页推荐（当前 {{ featuredTotal }} 款，首页最多显示 8 款）。</template>
      </p>

      <div v-if="loading && !list.length" class="pm-empty" role="status">正在读取菜单…</div>
      <div v-else-if="loadError" class="pm-empty"><strong role="alert">菜单未能加载：{{ loadError }}</strong><button class="btn btn-outlined" @click="load">重新加载</button></div>
      <div v-else-if="!shown.length" class="pm-empty">
        <span class="icon pm-empty-ic">{{ IC.local_cafe }}</span>
        <template v-if="filtered"><strong>没有符合条件的商品</strong><button class="btn btn-outlined" @click="reset">清除筛选</button></template>
        <template v-else-if="!cats.length"><strong>先建一个分类</strong><p>比如「美式」「拿铁」，再往里添加商品。</p><button class="btn btn-filled" @click="openCat()">新增分类</button></template>
        <template v-else><strong>{{ selectedCat ? '这个分类还没有商品' : '菜单里还没有商品' }}</strong><button class="btn btn-filled" @click="newProduct">新增商品</button></template>
      </div>

      <div v-else class="pm-grid">
        <article v-for="p in shown" :key="p.id" class="pc" :class="['pc-' + p.status, { dragging: dragId===p.id, busy: busy[p.id], movable: canReorder }]"
          :draggable="canReorder" @dragstart="dragStart(p, $event)" @dragover.prevent="dragOver(p)" @drop.prevent="dragEnd" @dragend="dragEnd">
          <button type="button" class="pc-media" :aria-label="'编辑 ' + p.name" @click="editing = p">
            <img v-if="p.image" :src="p.image" alt="" loading="lazy" draggable="false" />
            <span v-else class="pc-ph">{{ initial(p.name) }}<small>暂无图片</small></span>
            <span v-if="p.status!=='on'" class="pc-flag">{{ states[p.status] }}</span>
            <span class="pc-hover"><span class="icon">{{ IC.edit }}</span>编辑详情</span>
          </button>
          <button type="button" class="pc-star" :class="{on: p.featured}" :aria-pressed="p.featured" :disabled="busy[p.id]"
            :title="p.featured ? '取消首页推荐' : '设为首页推荐'" :aria-label="(p.featured ? '取消首页推荐 ' : '设为首页推荐 ') + p.name" @click="toggleFeatured(p)">
            <span class="icon" :class="{filled: p.featured}">{{ IC.star }}</span>
          </button>
          <div class="pc-body">
            <div class="pc-top">
              <div class="pc-names"><h3>{{ p.name }}</h3><div v-if="p.nameEn" class="pc-en" lang="en">{{ p.nameEn }}</div></div>
              <form v-if="priceEdit && priceEdit.id===p.id" class="pc-price-form" @submit.prevent="savePrice(p)">
                <span>¥</span><input v-focus v-model="priceEdit.value" type="number" step="0.01" min="0.01" :aria-label="p.name + ' 价格（元）'" @keydown.esc.stop.prevent="priceEdit=null" @blur="savePrice(p)" />
              </form>
              <button v-else type="button" class="pc-price" title="点击改价" :aria-label="p.name + ' 价格 ¥' + yuan2(p.price) + '，点击修改'" :disabled="busy[p.id]" @click="startPrice(p)">
                ¥{{ yuan2(p.price) }}<span class="icon">{{ IC.edit }}</span>
              </button>
            </div>
            <div class="pc-meta">
              <span v-if="!selectedCat">{{ catName(p.categoryId) }}</span>
              <span>{{ p.options.length ? p.options.map(g => g.name).join(' / ') : '无规格' }}</span>
              <span>已售 {{ p.sold }}</span>
            </div>
            <div v-if="p.tags.length" class="pc-tags"><span class="tag-chip primary" v-for="t in p.tags" :key="t">{{ t }}</span></div>
          </div>
          <div class="pc-foot">
            <div class="seg pc-seg" role="group" :aria-label="p.name + ' 销售状态'">
              <button v-for="(t,k) in states" :key="k" type="button" :class="'s-' + k" :aria-pressed="p.status===k" :disabled="busy[p.id]" @click="setStatus(p, k)">{{ t }}</button>
            </div>
            <div class="pc-tools">
              <button type="button" class="icon-btn" title="复制为新商品" :aria-label="'复制 ' + p.name" @click="duplicate(p)"><span class="icon sz18">{{ IC.content_copy }}</span></button>
              <button type="button" class="icon-btn danger" title="删除" :aria-label="'删除 ' + p.name" :disabled="busy[p.id]" @click="remove(p)"><span class="icon sz18">{{ IC.delete }}</span></button>
            </div>
          </div>
        </article>
        <button v-if="!filtered && cats.length" type="button" class="pc-new" @click="newProduct">
          <span class="icon">{{ IC.add }}</span><strong>新增商品</strong><small>{{ selectedCat ? '添加到「' + selectedCat.name + '」' : '添加到菜单' }}</small>
        </button>
      </div>
    </section>

    <ProductEditor v-if="editing" :key="editing.id || 'new'" :value="editing" :categories="cats" @close="editing=null" @saved="onSaved" @remove="remove" />

    <!-- category dialog -->
    <div class="scrim" v-if="catEdit" @click.self="!catBusy && (catEdit=null)" @keydown.esc="!catBusy && (catEdit=null)">
      <form class="dialog" role="dialog" aria-modal="true" aria-labelledby="menu-cat-title" @submit.prevent="changeCat(false)">
        <div class="dialog-header">
          <h3 id="menu-cat-title">{{ catEdit.id ? '编辑分类' : '新增分类' }}</h3>
          <button type="button" class="icon-btn" aria-label="关闭" :disabled="catBusy" @click="catEdit=null"><span class="icon">{{ IC.close }}</span></button>
        </div>
        <div class="dialog-body">
          <fieldset class="form-grid menu-cat-fields" :disabled="catBusy">
            <label class="field">分类名称 *<input class="input-outlined" v-model.trim="catEdit.name" required v-focus placeholder="如：拿铁" /></label>
            <label class="field">英文名<input class="input-outlined" v-model.trim="catEdit.name_en" placeholder="Lattes" /></label>
            <label class="field span2">说明<input class="input-outlined" v-model.trim="catEdit.note" placeholder="如：仅冰饮 · 无热款（显示在小程序分类标题下）" /></label>
            <label class="field">排序<input class="input-outlined" v-model.number="catEdit.sort" type="number" /><small class="muted">越小越靠前</small></label>
          </fieldset>
          <p v-if="catError" class="menu-cat-error" role="alert">{{ catError }}</p>
        </div>
        <div class="dialog-footer">
          <button v-if="catEdit.id" type="button" class="btn btn-text menu-delete-cat" :disabled="catBusy" @click="changeCat(true)">删除分类</button>
          <button type="button" class="btn btn-outlined" :disabled="catBusy" @click="catEdit=null">取消</button>
          <button class="btn btn-filled" :disabled="catBusy">{{ catBusy ? '处理中…' : '保存' }}</button>
        </div>
      </form>
    </div>
  </div>`,
};

/* ==================== Coupons ==================== */
const emptyCoupon = () => ({ id:0, name:'', type:'cash', value:'', maxOff:'', minAmount:'', total:0, perUser:1, validDays:7, startAt:'', endAt:'', claimable:true, code:'', description:'', active:true });

const Coupons = {
  setup() {
    const list = ref([]);
    const editing = ref(null);
    const sett = ref({});
    const loading = ref(true);
    const loadError = ref('');
    const saving = ref(false);
    const formError = ref('');
    const busyId = ref(0);
    const gifting = ref(null);
    async function load() {
      loadError.value = '';
      try { [list.value, sett.value] = await Promise.all([api('/coupons', { quiet:true }), api('/settings', { quiet:true })]); }
      catch (e) { loadError.value = errorText(e); }
      finally { loading.value = false; }
    }
    function edit(c) {
      formError.value = '';
      if (!c) { editing.value = emptyCoupon(); return; }
      editing.value = {
        ...c,
        value: c.type === 'cash' ? yuan(c.value) : c.value,
        maxOff: c.maxOff ? yuan(c.maxOff) : '',
        minAmount: c.minAmount ? yuan(c.minAmount) : '',
        startAt: (c.startAt || '').slice(0,16).replace(' ','T'),
        endAt: (c.endAt || '').slice(0,16).replace(' ','T'),
        code: c.code || '',
      };
    }
    function closeEdit() { if (!saving.value) editing.value = null; }
    const fmtDt = (s) => (s ? `${s.replace('T',' ')}${s.length===16?':00':''}` : null);
    function validate(c) {
      if (!c.name.trim()) return '请填写券名称。';
      if (c.type === 'cash' && !(Number(c.value) > 0)) return '减免金额必须大于 0。';
      if (c.type === 'discount' && !(Number.isInteger(Number(c.value)) && c.value >= 10 && c.value <= 99)) return '折扣值请填写 10~99 的整数，如 85 表示 8.5 折。';
      if (c.type === 'cash' && Number(c.minAmount) > 0 && Number(c.value) >= Number(c.minAmount)) return '减免金额应小于使用门槛，否则订单会被减到 0 元。';
      if ([c.minAmount, c.maxOff, c.total, c.perUser, c.validDays].some((v) => Number(v || 0) < 0)) return '数量和金额不能为负数。';
      if (c.startAt && c.endAt && c.startAt >= c.endAt) return '活动截止时间必须晚于开始时间。';
      return '';
    }
    async function save() {
      const c = editing.value;
      if (saving.value) return;
      formError.value = validate(c);
      if (formError.value) return;
      saving.value = true;
      const body = { ...c, value: c.type==='cash'?toFen(c.value):Number(c.value), maxOff:toFen(c.maxOff), minAmount:toFen(c.minAmount), startAt:fmtDt(c.startAt), endAt:fmtDt(c.endAt) };
      try {
        if (c.id) await api(`/coupons/${c.id}`, { method:'PUT', body, quiet:true });
        else await api('/coupons', { method:'POST', body, quiet:true });
        editing.value = null; toast(`「${c.name}」已保存`); load();
      } catch (e) { formError.value = errorText(e); }
      finally { saving.value = false; }
    }
    async function run(c, task) {
      if (busyId.value) return;
      busyId.value = c.id;
      try { await task(); await load(); } catch { /* api displays the error. */ }
      finally { busyId.value = 0; }
    }
    function remove(c) {
      if (!confirm(`删除「${c.name}」？\n已有顾客领取的券不会删除，只会停止发放。`)) return;
      run(c, async () => {
        const r = await api(`/coupons/${c.id}`, { method:'DELETE' });
        toast(r.disabled ? '已停止发放，已领取的券仍可使用' : '已删除');
      });
    }
    function toggle(c) {
      run(c, async () => {
        await api(`/coupons/${c.id}`, { method:'PUT', body:{ ...c, active:!c.active } });
        toast(c.active ? `「${c.name}」已停止发放` : `「${c.name}」已恢复发放`);
      });
    }
    const isNewbie = (c) => String(sett.value.newbie_coupon_id) === String(c.id);
    function setNewbie(c) {
      run(c, async () => {
        const id = isNewbie(c) ? '' : c.id;
        await api('/settings', { method:'PUT', body:{ newbie_coupon_id: id } });
        toast(id ? `新顾客首次登录将获得「${c.name}」` : '已取消新人券');
      });
    }
    async function openGift(c) {
      gifting.value = { coupon: c, target: 'some', text: '', busy: false, error: '', result: null, userTotal: null };
      try { gifting.value.userTotal = (await api('/users?size=1', { quiet:true })).total; } catch { /* count is informational */ }
    }
    function closeGift() { if (!gifting.value?.busy) gifting.value = null; }
    function parseRecipients(text) {
      const userIds = [];
      const phones = [];
      const invalid = [];
      for (const token of text.split(/[\s,，、;；]+/).filter(Boolean)) {
        if (/^\+?\d{11,15}$/.test(token)) phones.push(token);
        else if (/^#?\d{1,10}$/.test(token)) userIds.push(Number(token.replace('#', '')));
        else invalid.push(token);
      }
      return { userIds, phones, invalid };
    }
    async function sendGift() {
      const g = gifting.value;
      if (!g || g.busy) return;
      g.error = '';
      g.result = null;
      let body;
      if (g.target === 'all') {
        if (!confirm(`向全部 ${g.userTotal ?? ''} 位顾客发放「${g.coupon.name}」？此操作无法撤回。`)) return;
        body = { all: true };
      } else {
        const { userIds, phones, invalid } = parseRecipients(g.text);
        if (invalid.length) { g.error = `无法识别：${invalid.slice(0, 5).join('、')}。请填写顾客 ID 或手机号。`; return; }
        if (!userIds.length && !phones.length) { g.error = '请填写至少一位顾客的 ID 或手机号。'; return; }
        body = { userIds, phones };
      }
      g.busy = true;
      try {
        g.result = await api(`/coupons/${g.coupon.id}/gift`, { method:'POST', body, quiet:true });
        if (g.result.success) toast(`已发放 ${g.result.success} 张「${g.coupon.name}」`);
        g.text = '';
        load();
      } catch (e) { g.error = errorText(e); }
      finally { g.busy = false; }
    }
    onMounted(load);
    return { list, editing, loading, loadError, saving, formError, busyId, gifting, load, edit, closeEdit, save, remove, toggle,
      openGift, closeGift, sendGift, setNewbie, isNewbie, yuan2, couponFace, IC };
  },
  template: `
  <div>
    <div class="page-actions">
      <p class="muted">{{ loading ? '正在读取优惠券…' : '共 ' + list.length + ' 个优惠活动' }}</p>
      <button class="btn btn-filled" :disabled="loading" @click="edit()"><span class="icon" aria-hidden="true">{{ IC.add }}</span>新建优惠券</button>
    </div>
    <p v-if="loadError" class="inline-alert" role="alert">优惠券未能加载：{{ loadError }}<button class="btn btn-text sm" @click="load">重试</button></p>
    <div v-if="list.length" class="card-outlined coupon-list">
      <div class="table-region coupon-table-region" tabindex="0" role="region" aria-label="优惠券列表">
        <table class="data-table coupon-table">
          <thead><tr>
            <th scope="col">优惠券</th><th scope="col">优惠</th><th scope="col">使用条件</th><th scope="col">已发 / 总量 / 已用</th><th scope="col">有效期</th><th scope="col">领取方式</th><th scope="col">状态</th><th scope="col" class="coupon-actions">操作</th>
          </tr></thead>
          <tbody>
            <tr v-for="c in list" :key="c.id" :aria-busy="busyId === c.id">
              <th scope="row" class="coupon-name"><strong>{{ c.name }}</strong><small>{{ c.type === 'discount' ? '折扣券' : '满减券' }}<template v-if="isNewbie(c)"> · 新人券</template></small></th>
              <td><strong class="coupon-value tabular">{{ couponFace(c) }}</strong></td>
              <td><span>{{ c.minAmount ? '满 ¥' + yuan2(c.minAmount) + ' 可用' : '无门槛' }}</span><small v-if="c.type==='discount' && c.maxOff">最高减 ¥{{ yuan2(c.maxOff) }}</small></td>
              <td class="tabular"><span>{{ c.issued }}{{ c.total ? ' / ' + c.total : ' / 不限' }} / {{ c.used }}</span><small>每人限领 {{ c.perUser || '不限' }} 张</small></td>
              <td><span>{{ c.validDays ? '领取后 ' + c.validDays + ' 天' : '长期有效' }}</span><small v-if="c.startAt || c.endAt">{{ c.startAt ? c.startAt.slice(0,10) : '不限' }} 至 {{ c.endAt ? c.endAt.slice(0,10) : '不限' }}</small></td>
              <td><span>{{ c.code ? '兑换码领取' : c.claimable ? '领券中心' : '后台发放' }}</span><small v-if="c.code">{{ c.code }}</small></td>
              <td><span class="status-chip" :class="c.active ? 'status-ready' : 'status-completed'">{{ c.active ? '发放中' : '已停止' }}</span></td>
              <td class="coupon-actions">
                <div class="coupon-action-row">
                  <button class="btn btn-outlined sm" :disabled="!!busyId || !c.active" :title="c.active ? '' : '恢复发放后才能发券'" :aria-label="'发券：' + c.name" @click="openGift(c)">发券</button>
                  <button class="btn btn-text sm" :disabled="!!busyId" :aria-label="'编辑：' + c.name" @click="edit(c)">编辑</button>
                  <details class="coupon-more">
                    <summary class="btn btn-text sm" :aria-label="'更多操作：' + c.name">更多<span class="icon" aria-hidden="true">{{ IC.expand_more }}</span></summary>
                    <div class="coupon-more-actions">
                      <button class="btn btn-text sm" :disabled="!!busyId" @click="setNewbie(c)">{{ isNewbie(c) ? '取消新人券' : '设为新人券' }}</button>
                      <button class="btn btn-text sm" :disabled="!!busyId" @click="toggle(c)">{{ c.active ? '停止发放' : '恢复发放' }}</button>
                      <button class="btn btn-text sm destructive" :disabled="!!busyId" @click="remove(c)">删除</button>
                    </div>
                  </details>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-footer"><span>已发放 {{ list.reduce((sum, c) => sum + Number(c.issued || 0), 0) }} 张</span><span>已使用 {{ list.reduce((sum, c) => sum + Number(c.used || 0), 0) }} 张</span></div>
    </div>
    <p class="empty-state" v-if="!loading && !loadError && !list.length">还没有优惠券，点击“新建优惠券”创建活动。</p>

    <!-- edit dialog -->
    <div class="scrim" v-if="editing" @click.self="closeEdit" @keydown.esc="closeEdit">
      <form class="dialog wide" role="dialog" aria-modal="true" aria-labelledby="coupon-form-title" @submit.prevent="save" @input="formError=''">
        <div class="dialog-header">
          <h3 id="coupon-form-title">{{ editing.id ? '编辑优惠券' : '新建优惠券' }}</h3>
          <button type="button" class="icon-btn" aria-label="关闭" :disabled="saving" @click="closeEdit"><span class="icon">{{ IC.close }}</span></button>
        </div>
        <div class="dialog-body">
          <fieldset class="form-grid plain-fieldset" :disabled="saving">
            <div class="field span2"><label for="coupon-name">名称 *</label><input id="coupon-name" class="input-outlined" v-model.trim="editing.name" placeholder="如：满 30 减 6" /></div>
            <div class="field">
              <label for="coupon-type">类型</label>
              <select id="coupon-type" class="input-outlined" v-model="editing.type"><option value="cash">满减券</option><option value="discount">折扣券</option></select>
            </div>
            <div class="field" v-if="editing.type==='cash'">
              <label for="coupon-value">减免金额（元）*</label><input id="coupon-value" class="input-outlined" v-model="editing.value" type="number" min="0.01" step="0.01" />
            </div>
            <div class="field" v-else>
              <label for="coupon-value">折扣值（10~99，85=8.5折）*</label><input id="coupon-value" class="input-outlined" v-model="editing.value" type="number" min="10" max="99" step="1" placeholder="85" />
            </div>
            <div class="field"><label for="coupon-min">使用门槛（元，0=无门槛）</label><input id="coupon-min" class="input-outlined" v-model="editing.minAmount" type="number" min="0" step="0.01" placeholder="0" /></div>
            <div class="field" v-if="editing.type==='discount'"><label for="coupon-max">最高优惠（元，0=不封顶）</label><input id="coupon-max" class="input-outlined" v-model="editing.maxOff" type="number" min="0" step="0.01" placeholder="0" /></div>
            <div class="field"><label for="coupon-total">发放总量（0=不限）</label><input id="coupon-total" class="input-outlined" v-model.number="editing.total" type="number" min="0" /></div>
            <div class="field"><label for="coupon-per">每人限领（0=不限）</label><input id="coupon-per" class="input-outlined" v-model.number="editing.perUser" type="number" min="0" /></div>
            <div class="field"><label for="coupon-days">有效天数（0=长期）</label><input id="coupon-days" class="input-outlined" v-model.number="editing.validDays" type="number" min="0" /></div>
            <div class="field"><label for="coupon-start">活动开始</label><input id="coupon-start" class="input-outlined" v-model="editing.startAt" type="datetime-local" /></div>
            <div class="field"><label for="coupon-end">活动截止</label><input id="coupon-end" class="input-outlined" v-model="editing.endAt" type="datetime-local" /></div>
            <div class="field"><label for="coupon-code">兑换码（选填）</label><input id="coupon-code" class="input-outlined" v-model.trim="editing.code" maxlength="80" placeholder="APLUS2026" /></div>
            <div class="field span2"><label for="coupon-desc">说明</label><input id="coupon-desc" class="input-outlined" v-model="editing.description" /></div>
            <div class="span2 flex gap-20">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" v-model="editing.claimable" />在小程序领券中心展示</label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" v-model="editing.active" />启用</label>
            </div>
          </fieldset>
        </div>
        <div class="dialog-footer">
          <p v-if="formError" class="inline-alert footer-alert" role="alert">{{ formError }}</p>
          <button type="button" class="btn btn-outlined" :disabled="saving" @click="closeEdit">取消</button>
          <button class="btn btn-filled" :disabled="saving"><span class="icon">{{ saving ? IC.sync : IC.save }}</span>{{ saving ? '保存中…' : '保存' }}</button>
        </div>
      </form>
    </div>

    <!-- gift dialog -->
    <div class="scrim" v-if="gifting" @click.self="closeGift" @keydown.esc="closeGift">
      <form class="dialog" role="dialog" aria-modal="true" aria-labelledby="gift-title" @submit.prevent="sendGift" @input="gifting.error=''">
        <div class="dialog-header">
          <h3 id="gift-title">发放「{{ gifting.coupon.name }}」</h3>
          <button type="button" class="icon-btn" aria-label="关闭" :disabled="gifting.busy" @click="closeGift"><span class="icon">{{ IC.close }}</span></button>
        </div>
        <div class="dialog-body">
          <fieldset class="plain-fieldset gift-fields" :disabled="gifting.busy">
            <legend class="sr-only">发放对象</legend>
            <label class="gift-target"><input type="radio" value="some" v-model="gifting.target" />指定顾客</label>
            <label class="gift-target"><input type="radio" value="all" v-model="gifting.target" />全部顾客<span v-if="gifting.userTotal !== null" class="muted">（{{ gifting.userTotal }} 人）</span></label>
            <template v-if="gifting.target === 'some'">
              <label class="field mt-8" for="gift-recipients">顾客 ID 或手机号
                <textarea id="gift-recipients" class="input-outlined textarea" rows="4" v-model="gifting.text" placeholder="每行一个，或用逗号分隔&#10;例：12, 13800138000"></textarea>
              </label>
              <p class="muted body-sm">顾客 ID 可在“顾客”页查看。发放不受“每人限领”限制，但受发放总量限制。</p>
            </template>
            <p v-else class="muted body-sm mt-8">将向每位顾客各发 1 张。发放不受“每人限领”限制，但受发放总量限制。</p>
          </fieldset>
          <p v-if="gifting.error" class="inline-alert mt-8" role="alert">{{ gifting.error }}</p>
          <div v-if="gifting.result" class="gift-result" role="status">
            <strong>已发放 {{ gifting.result.success }} 张</strong>
            <span v-if="gifting.result.failed">，{{ gifting.result.failed }} 张未发出：{{ gifting.result.reason }}</span>
            <div v-if="gifting.result.unknown?.length" class="muted body-sm">未找到：{{ gifting.result.unknown.join('、') }}</div>
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn btn-outlined" :disabled="gifting.busy" @click="closeGift">{{ gifting.result ? '完成' : '取消' }}</button>
          <button class="btn btn-filled" :disabled="gifting.busy"><span class="icon">{{ gifting.busy ? IC.sync : IC.send }}</span>{{ gifting.busy ? '发放中…' : '发放' }}</button>
        </div>
      </form>
    </div>
  </div>`,
};

/* ==================== Users ==================== */
const Users = {
  setup() {
    const q = reactive({ keyword:'', role:'', page:1 });
    const data = ref({ total:0, list:[] });
    const loading = ref(true);
    const loadError = ref('');
    const busyId = ref(0);
    let request = 0;
    async function load() {
      const current = ++request;
      loading.value = true; loadError.value = '';
      try {
        const result = await api(`/users?${new URLSearchParams(q)}`, { quiet:true });
        if (current === request) data.value = result;
      } catch (e) { if (current === request) loadError.value = errorText(e); }
      finally { if (current === request) loading.value = false; }
    }
    function search() { q.page = 1; load(); }
    const label = (u) => `「${u.nickname || '顾客 #' + u.id}」`;
    async function setRole(u) {
      if (busyId.value) return;
      const role = u.role === 'staff' ? 'customer' : 'staff';
      const question = role === 'staff'
        ? `将${label(u)}设为店员？\n店员可在小程序“我的 → 店员工作台”制作、叫号、核销订单，并暂停或恢复接单。`
        : `取消${label(u)}的店员身份？\n对方将无法再进入店员工作台。`;
      if (!confirm(question)) return;
      busyId.value = u.id;
      try {
        await api(`/users/${u.id}/role`, { method:'PATCH', body:{ role } });
        u.role = role;
        toast(role === 'staff' ? `${label(u)}已设为店员` : `已取消${label(u)}的店员身份`);
      } catch { /* api displays the error. */ }
      finally { busyId.value = 0; }
    }
    onMounted(load);
    const pages = computed(() => Math.max(1, Math.ceil(data.value.total / 20)));
    return { q, data, loading, loadError, busyId, load, search, setRole, yuan, pages, IC };
  },
  template: `
  <div>
    <div class="flex items-center gap-12 mb-16">
      <span class="flex-1 muted" role="status">{{ loading && !data.list.length ? '正在读取顾客…' : '共 ' + data.total + ' 人' }}</span>
    </div>
    <form class="filter-bar search-filters mb-12" @submit.prevent="search">
      <select class="input-outlined" aria-label="顾客身份" v-model="q.role" @change="search">
        <option value="">全部身份</option><option value="staff">店员</option><option value="customer">顾客</option>
      </select>
      <input class="input-outlined filter-keyword" aria-label="搜索顾客" type="search" v-model.trim="q.keyword" placeholder="ID / 昵称 / 手机号" />
      <button class="btn btn-filled sm"><span class="icon" aria-hidden="true">{{ IC.search }}</span>搜索</button>
    </form>
    <p v-if="loadError" class="inline-alert" role="alert">顾客列表未能加载：{{ loadError }}<button class="btn btn-text sm" @click="load">重试</button></p>
    <div class="card-outlined table-region" tabindex="0" role="region" aria-label="顾客列表" :aria-busy="loading">
      <table class="data-table">
        <thead><tr><th>ID</th><th>顾客</th><th>手机</th><th>订单数</th><th>累计消费</th><th>注册时间</th><th>身份</th><th style="text-align:right">操作</th></tr></thead>
        <tbody>
          <tr v-for="u in data.list" :key="u.id">
            <td class="muted body-sm">{{ u.id }}</td>
            <td>
              <div class="flex items-center gap-8">
                <div class="user-avatar"><img alt="" v-if="u.avatar" :src="u.avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%" /><span v-else class="icon sz18">{{ IC.person }}</span></div>
                <span>{{ u.nickname || '微信用户' }}</span>
              </div>
            </td>
            <td class="muted">{{ u.phone || '—' }}</td>
            <td>{{ u.orders }}</td>
            <td class="tabular">¥{{ yuan(u.spent) }}</td>
            <td class="muted body-sm">{{ (u.created_at||'').slice(0,10) }}</td>
            <td><span class="tag-chip" :class="u.role==='staff'?'secondary':''">{{ u.role==='staff'?'店员':'顾客' }}</span></td>
            <td style="text-align:right"><button class="btn btn-outlined sm" :disabled="!!busyId" @click="setRole(u)">{{ busyId === u.id ? '处理中…' : u.role==='staff' ? '取消店员' : '设为店员' }}</button></td>
          </tr>
        </tbody>
      </table>
      <div class="empty-state" v-if="!loading && !loadError && !data.list.length"><span class="icon">{{ IC.group }}</span>{{ q.keyword || q.role ? '没有符合条件的顾客' : '暂无顾客' }}</div>
      <div class="pager" style="padding:12px 16px" v-if="data.total>20">
        <span class="page-info">共 {{ data.total }} 人</span>
        <button class="btn btn-outlined sm" :disabled="q.page<=1" @click="q.page--;load()">上一页</button>
        <span class="label-md">{{ q.page }} / {{ pages }}</span>
        <button class="btn btn-outlined sm" :disabled="q.page>=pages" @click="q.page++;load()">下一页</button>
      </div>
    </div>
  </div>`,
};

/* ==================== Weekly hours ==================== */
const WEEK = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const HH_MM = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const blankRange = () => ({ start: '', end: '' });
const MIDNIGHT_HELP = '跨午夜请拆为当天至 24:00、次日从 00:00 开始的两个时段。';
function rangeError(ranges, label, enabled = true) {
  if (enabled && !ranges.length) return label + '至少需要一个时段。';
  for (const { start, end } of ranges) {
    if (!HH_MM.test(start) || (!HH_MM.test(end) && end !== '24:00')) {
      return label + '的时间请用 HH:mm 格式，24:00 仅能作为结束时间。';
    }
    if (start >= end) return label + '的结束时间必须晚于开始时间。' + MIDNIGHT_HELP;
  }
  const sorted = ranges.slice().sort((a, b) => a.start.localeCompare(b.start));
  if (sorted.some((range, index) => index > 0 && range.start < sorted[index - 1].end)) {
    return label + '的营业时段不能重叠。';
  }
  return '';
}
const HourRanges = {
  props: ['ranges', 'label'],
  emits: ['add', 'remove'],
  setup() { return { IC }; },
  template: `
    <div class="hour-ranges">
      <div class="hour-range" v-for="(range, index) in ranges" :key="range">
        <input class="input-outlined tabular" type="text" maxlength="5" placeholder="HH:mm" autocomplete="off"
          :aria-label="label + '时段 ' + (index + 1) + ' 开始时间'" v-model.trim="range.start" />
        <span aria-hidden="true">至</span>
        <input class="input-outlined tabular" type="text" maxlength="5" placeholder="HH:mm" autocomplete="off"
          :aria-label="label + '时段 ' + (index + 1) + ' 结束时间'" v-model.trim="range.end" />
        <button type="button" class="btn btn-text sm destructive" :aria-label="'移除' + label + '时段 ' + (index + 1)" @click="$emit('remove', index)">
          移除
        </button>
      </div>
      <button type="button" class="btn btn-text sm" :aria-label="'为' + label + '添加时段'" @click="$emit('add')">
        <span class="icon" aria-hidden="true">{{ IC.add }}</span>添加时段
      </button>
    </div>`,
};
const WeeklyHours = {
  components: { HourRanges },
  props: { jump: Boolean },
  setup(props) {
    const panel = ref(null);
    const draft = ref(null);
    const baseline = ref('');
    const status = ref(null);
    const saving = ref(false);
    const loadError = ref('');
    const saveError = ref('');
    const batchError = ref('');
    const batchMessage = ref('');
    const selected = ref([]);
    const batchRanges = ref([blankRange()]);
    const nextTime = computed(() => scheduleTime(status.value?.isOpen ? status.value?.nextChangeAt : status.value?.nextOpenAt));
    const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== baseline.value);
    function accept(result) {
      draft.value = { mode: result.mode, days: result.days, revision: result.revision };
      baseline.value = JSON.stringify(draft.value);
      status.value = result.status;
    }
    async function load() {
      loadError.value = '';
      try { accept(await api('/hours', { quiet: true })); }
      catch { loadError.value = '无法读取营业时间，请重试。'; }
    }
    async function save() {
      if (!dirty.value || saving.value) return;
      for (const entry of draft.value.days) {
        saveError.value = rangeError(entry.ranges, WEEK[entry.day - 1], entry.enabled);
        if (saveError.value) return;
      }
      saving.value = true;
      try {
        accept(await api('/hours', { method: 'PUT', body: draft.value, quiet: true }));
        toast('已保存每周营业时间');
      } catch (error) { saveError.value = error.status ? error.message : '保存失败，请检查连接后重试。'; }
      finally { saving.value = false; }
    }
    function setEnabled(entry, enabled) {
      entry.enabled = enabled;
      if (enabled && !entry.ranges.length) entry.ranges.push(blankRange());
      if (!enabled) entry.ranges = entry.ranges.filter(({ start, end }) => start || end);
    }
    function applyBatch() {
      batchMessage.value = '';
      batchError.value = !selected.value.length ? '请先选择要覆盖的日期。' : rangeError(batchRanges.value, '模板');
      if (batchError.value) return;
      for (const entry of draft.value.days) {
        if (!selected.value.includes(entry.day)) continue;
        entry.enabled = true;
        entry.ranges = batchRanges.value.map(({ start, end }) => ({ start, end }));
      }
      saveError.value = '';
      batchMessage.value = '已填写 ' + selected.value.length + ' 天，保存后生效。';
    }
    function jumpToHours() {
      if (props.jump) nextTick(() => panel.value?.scrollIntoView({ block: 'start' }));
    }
    onMounted(() => { load(); jumpToHours(); });
    watch(() => props.jump, jumpToHours);
    return { panel, draft, status, saving, dirty, loadError, saveError, batchError, batchMessage, selected, batchRanges, nextTime,
      load, save, setEnabled, applyBatch, blankRange, WEEK, MIDNIGHT_HELP, HOURS_MODES, IC };
  },
  template: `
    <section class="card-outlined card-padded hours-panel" ref="panel" aria-labelledby="hours-title">
      <header class="hours-heading">
        <h2 id="hours-title">每周营业时间</h2>
        <div v-if="status" class="hours-current">
          <span class="status-chip" :class="status.isOpen ? 'status-ready' : 'status-pending'">{{ status.isOpen ? '接单中' : '暂停接单' }}</span>
          <span class="muted body-sm" v-if="nextTime">{{ status.isOpen ? '营业至' : '下次营业' }} {{ nextTime }}</span>
        </div>
      </header>
      <p v-if="loadError" role="alert" class="inline-alert">{{ loadError }}<button class="btn btn-text sm" @click="load">重试</button></p>
      <p v-else-if="!draft" role="status" class="muted">正在读取营业时间…</p>
      <form v-else @submit.prevent="save" @input="saveError=''">
        <fieldset :disabled="saving" class="hours-form">
          <div class="field hours-mode">
            <label for="hours-mode">接单模式</label>
            <select id="hours-mode" class="input-outlined" v-model="draft.mode">
              <option v-for="(text, mode) in HOURS_MODES" :key="mode" :value="mode">{{ text }}</option>
            </select>
          </div>
          <p class="body-sm muted hours-hint">北京时间（UTC+8）。{{ MIDNIGHT_HELP }}</p>
          <details class="hours-batch">
            <summary>批量填写营业时段</summary>
            <div class="batch-content" @input="batchError=''; batchMessage=''">
              <p class="body-sm muted">模板会覆盖并启用所选日期的全部时段。</p>
              <div class="batch-helpers" role="group" aria-label="快速选择日期">
                <button type="button" class="btn btn-outlined sm" @click="selected=[1,2,3,4,5]; batchError=''; batchMessage=''">周一至周五</button>
                <button type="button" class="btn btn-outlined sm" @click="selected=[6,7]; batchError=''; batchMessage=''">周末</button>
                <button type="button" class="btn btn-outlined sm" @click="selected=[1,2,3,4,5,6,7]; batchError=''; batchMessage=''">全周</button>
              </div>
              <div class="batch-days" role="group" aria-label="选择应用模板的日期">
                <label v-for="(day, index) in WEEK" :key="day" class="batch-day"><input type="checkbox" v-model="selected" :value="index + 1" />{{ day }}</label>
              </div>
              <HourRanges :ranges="batchRanges" label="模板" @add="batchRanges.push(blankRange()); batchError=''" @remove="batchRanges.splice($event, 1); batchError=''" />
              <div class="batch-footer">
                <button type="button" class="btn btn-tonal sm" @click="applyBatch">应用到所选日期</button>
                <p class="inline-alert" v-if="batchError" role="alert">{{ batchError }}</p>
                <p v-else-if="batchMessage" class="body-sm" role="status">{{ batchMessage }}</p>
              </div>
            </div>
          </details>
          <div class="hours-days">
            <div class="hours-day" v-for="entry in draft.days" :key="entry.day">
              <label class="day-toggle">
                <input type="checkbox" role="switch" :checked="entry.enabled" :aria-label="WEEK[entry.day - 1] + '营业'" @change="setEnabled(entry, $event.target.checked)" />
                <span class="m3-switch-track" aria-hidden="true"></span>
                <strong>{{ WEEK[entry.day - 1] }}</strong>
              </label>
              <HourRanges v-if="entry.enabled || entry.ranges.length" :ranges="entry.ranges" :label="WEEK[entry.day - 1]"
                @add="entry.ranges.push(blankRange()); saveError=''" @remove="entry.ranges.splice($event, 1); saveError=''" />
              <span v-else class="muted body-sm">休息</span>
            </div>
          </div>
          <p v-if="saveError" class="inline-alert" role="alert">{{ saveError }}</p>
          <div class="hours-footer">
            <span class="muted body-sm" role="status">{{ dirty ? '有未保存的更改' : '' }}</span>
            <button class="btn btn-filled" type="submit" :disabled="!dirty || saving">{{ saving ? '正在保存…' : '保存营业时间' }}</button>
          </div>
        </fieldset>
      </form>
    </section>`,
};

/* ==================== Settings ==================== */
const Settings = {
  components: { WeeklyHours },
  props: { subpage: String },
  setup() {
    const SHOP_FIELDS = ['shop_name', 'shop_name_en', 'slogan', 'notice', 'address', 'phone', 'pickup_prefix', 'order_timeout_min'];
    const s = ref(null);
    const loadError = ref('');
    const saving = ref(false);
    const saveError = ref('');
    const baseline = ref('');
    const shopFields = () => JSON.stringify(SHOP_FIELDS.map((key) => String(s.value?.[key] ?? '')));
    const dirty = computed(() => !!s.value && shopFields() !== baseline.value);
    const pwd = reactive({ oldPassword:'', newPassword:'', confirm:'' });
    const pwdBusy = ref(false);
    const pwdError = ref('');
    async function load() {
      loadError.value = '';
      try { s.value = await api('/settings', { quiet:true }); baseline.value = shopFields(); }
      catch (e) { loadError.value = errorText(e); }
    }
    async function save() {
      if (saving.value || !dirty.value) return;
      const timeout = Number(s.value.order_timeout_min);
      if (!String(s.value.shop_name || '').trim()) { saveError.value = '请填写店名。'; return; }
      if (!Number.isInteger(timeout) || timeout < 1 || timeout > 120) { saveError.value = '未支付自动取消时间请填写 1~120 分钟的整数。'; return; }
      if (!/^[A-Za-z]{0,2}$/.test(String(s.value.pickup_prefix || ''))) { saveError.value = '取餐号前缀最多 2 个英文字母。'; return; }
      saving.value = true; saveError.value = '';
      try {
        const body = Object.fromEntries(SHOP_FIELDS.map((key) => [key, key === 'pickup_prefix' ? String(s.value[key] || '').toUpperCase() : s.value[key]]));
        await api('/settings', { method:'PUT', body, quiet:true });
        s.value.pickup_prefix = body.pickup_prefix;
        baseline.value = shopFields();
        toast('门店与订单设置已保存');
      } catch (e) { saveError.value = errorText(e); }
      finally { saving.value = false; }
    }
    async function changePwd() {
      if (pwdBusy.value) return;
      pwdError.value = !pwd.oldPassword ? '请输入原密码。'
        : pwd.newPassword.length < 8 ? '新密码至少 8 位。'
        : pwd.newPassword !== pwd.confirm ? '两次输入的新密码不一致。'
        : pwd.newPassword === pwd.oldPassword ? '新密码不能与原密码相同。' : '';
      if (pwdError.value) return;
      pwdBusy.value = true;
      try {
        await api('/password', { method:'POST', body:{ oldPassword: pwd.oldPassword, newPassword: pwd.newPassword }, quiet:true });
        pwd.oldPassword = pwd.newPassword = pwd.confirm = '';
        toast('密码已修改');
      } catch (e) { pwdError.value = errorText(e); }
      finally { pwdBusy.value = false; }
    }
    onMounted(load);
    return { s, loadError, saving, saveError, dirty, load, save, pwd, pwdBusy, pwdError, changePwd, IC };
  },
  template: `
  <div class="settings-stack">
    <WeeklyHours :jump="subpage === 'hours'" />
    <p v-if="loadError" class="inline-alert" role="alert">门店设置未能加载：{{ loadError }}<button class="btn btn-text sm" @click="load">重试</button></p>
    <p v-else-if="!s" class="muted" role="status">正在读取门店设置…</p>
    <div v-if="s" class="card-outlined card-padded">
      <form @submit.prevent="save" @input="saveError=''">
      <fieldset class="plain-fieldset" :disabled="saving">
      <div class="settings-section">
        <h2>门店信息</h2>
        <div class="form-grid">
          <div class="field"><label>店名</label><input class="input-outlined" v-model="s.shop_name" /></div>
          <div class="field"><label>英文名</label><input class="input-outlined" v-model="s.shop_name_en" /></div>
          <div class="field span2"><label>标语</label><input class="input-outlined" v-model="s.slogan" /></div>
          <div class="field span2"><label>公告（显示在小程序首页）</label><input class="input-outlined" v-model="s.notice" /></div>
          <div class="field"><label>地址</label><input class="input-outlined" v-model="s.address" /></div>
          <div class="field"><label>电话</label><input class="input-outlined" v-model="s.phone" /></div>
        </div>
      </div>
      <div class="settings-section">
        <h4>订单设置</h4>
        <div class="form-grid">
          <div class="field"><label>取餐号前缀（每日从 001 重置）</label><input class="input-outlined" v-model="s.pickup_prefix" maxlength="2" placeholder="A" /></div>
          <div class="field"><label>未支付自动取消（分钟）</label><input class="input-outlined" v-model.number="s.order_timeout_min" type="number" min="1" max="120" step="1" /></div>
        </div>
        <p v-if="saveError" class="inline-alert mt-12" role="alert">{{ saveError }}</p>
        <div class="hours-footer mt-12">
          <span class="muted body-sm" role="status">{{ dirty ? '有未保存的更改' : '' }}</span>
          <button class="btn btn-filled" :disabled="saving || !dirty">{{ saving ? '正在保存…' : '保存门店与订单设置' }}</button>
        </div>
      </div>
      </fieldset>
      </form>
      <div class="settings-section">
        <h4>易支付</h4>
        <dl class="kv-list">
          <dt>状态</dt><dd><span class="tag-chip" :class="s._epay.configured ? 'tertiary' : 'error'">{{ s._epay.configured ? '已配置' : '未配置' }}</span> <span class="muted body-sm" v-if="s._mockPay">· 允许模拟支付（开发用）</span></dd>
          <dt>接口地址</dt><dd>{{ s._epay.api || '—' }}</dd>
          <dt>商户号 PID</dt><dd>{{ s._epay.pid || '—' }}</dd>
          <dt>支付方式</dt><dd>{{ s._epay.types.join(', ') || '—' }}</dd>
          <dt>原生付款码</dt><dd>{{ s._epay.useMapi ? '开启（mapi.php）' : '关闭（收银台跳转）' }}</dd>
          <dt>异步通知 URL</dt><dd><code>{{ s._epay.notifyUrl }}</code></dd>
        </dl>
        <div class="muted body-sm mt-8">在 <code>server/.env</code> 中配置 EPAY_API / EPAY_PID / EPAY_KEY，修改后重启服务生效。</div>
      </div>
      <div class="settings-section">
        <h4>微信小程序</h4>
        <dl class="kv-list">
          <dt>登录模式</dt><dd><span class="tag-chip" :class="s._wx.devMode ? 'error' : 'tertiary'">{{ s._wx.devMode ? '开发模式（未配置 AppSecret）' : '正式模式 · ' + s._wx.appid }}</span></dd>
        </dl>
      </div>
      <div class="settings-section">
        <h4>修改管理员密码</h4>
        <form class="form-grid" @submit.prevent="changePwd" @input="pwdError=''">
          <input type="text" name="username" autocomplete="username" hidden />
          <div class="field"><label for="pwd-old">原密码</label><input id="pwd-old" class="input-outlined" v-model="pwd.oldPassword" type="password" autocomplete="current-password" /></div>
          <div class="field"><label for="pwd-new">新密码（至少 8 位）</label><input id="pwd-new" class="input-outlined" v-model="pwd.newPassword" type="password" autocomplete="new-password" /></div>
          <div class="field"><label for="pwd-confirm">再次输入新密码</label><input id="pwd-confirm" class="input-outlined" v-model="pwd.confirm" type="password" autocomplete="new-password" /></div>
          <div class="span2"><p v-if="pwdError" class="inline-alert" role="alert">{{ pwdError }}</p><button class="btn btn-tonal" :disabled="pwdBusy"><span class="icon">{{ IC.lock }}</span>{{ pwdBusy ? '正在修改…' : '修改密码' }}</button></div>
        </form>
      </div>
    </div>
  </div>`,
};

/* ==================== App shell ==================== */
const NAV = [
  { key:'dashboard', icon:'dashboard',    label:'概览',   comp: Dashboard },
  { key:'orders',    icon:'receipt_long',  label:'订单',   comp: Orders },
  { key:'products',  icon:'restaurant_menu',label:'菜单',  comp: Products },
  { key:'coupons',   icon:'loyalty',       label:'优惠券', comp: Coupons },
  { key:'users',     icon:'group',         label:'顾客',   comp: Users },
  { key:'settings',  icon:'settings',      label:'设置',   comp: Settings },
];

const App = {
  components: { Login, ...Object.fromEntries(NAV.map((n) => [n.key, n.comp])) },
  setup() {
    const route = ref(location.hash.slice(1));
    const page = computed(() => NAV.find((n) => n.key === route.value.split('/')[0]) || NAV[0]);
    const subpage = computed(() => route.value.split('/')[1] || '');
    const pending = ref(0);
    function readRoute() { route.value = location.hash.slice(1); }
    const dateLabel = ref('');
    async function poll() {
      dateLabel.value = new Date().toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai', month: 'long', day: 'numeric', weekday: 'long' });
      if (!store.token) { pending.value = 0; return; }
      try { const d = await api('/orders?status=paid&size=1', { quiet: true }); pending.value = d.total; } catch { /* ignore */ }
    }
    let tmr;
    onMounted(() => { window.addEventListener('hashchange', readRoute); poll(); tmr = setInterval(poll, 15000); });
    onUnmounted(() => { window.removeEventListener('hashchange', readRoute); clearInterval(tmr); });
    watch(() => store.token, poll);
    return { store, page, subpage, dateLabel, NAV, pending, logout, IC };
  },
  template: `
  <Login v-if="!store.token" />
  <div v-else class="app-layout">
    <!-- nav drawer -->
    <nav class="nav-drawer" aria-label="后台导航">
      <div class="nav-header">
        <div class="nav-logo">
          <img class="brand-mark" src="assets/aplus-mark.svg" alt="" />
          <div class="nav-logo-text"><strong>Aplus Café</strong><p>阿普拉斯咖啡</p></div>
        </div>
      </div>
      <div class="nav-items">
        <a class="nav-item" :class="{active: page.key===n.key}" :aria-current="page.key===n.key ? 'page' : undefined" :href="'#' + n.key" v-for="n in NAV" :key="n.key">
          <span class="icon" aria-hidden="true">{{ IC[n.icon] }}</span>
          <span class="label">{{ n.label }}</span>
          <span class="badge" v-if="n.key==='orders' && pending" :aria-label="pending + ' 单待制作'">{{ pending }}</span>
        </a>
      </div>
      <div class="nav-footer">
        <div class="nav-footer-avatar"><span class="icon">{{ IC.account_circle }}</span></div>
        <span class="nav-footer-name">{{ store.username }}</span>
        <button class="icon-btn nav-footer-logout" @click="logout" aria-label="退出登录" title="退出登录"><span class="icon" aria-hidden="true">{{ IC.logout }}</span></button>
      </div>
    </nav>

    <!-- main -->
    <main class="main">
      <header class="top-bar">
        <h1>{{ page.label }}</h1>
        <span class="muted body-sm">{{ dateLabel }}</span>
      </header>
      <div class="page">
        <component :is="page.key" :subpage="subpage" />
      </div>
    </main>
  </div>

  <!-- snackbar -->
  <transition name="snack">
    <div class="snackbar" role="status" :class="{error: store.toast?.type==='error'}" v-if="store.toast">
      <span class="icon">{{ store.toast.type==='error' ? IC.error : IC.check_circle }}</span>
      {{ store.toast.msg }}
    </div>
  </transition>`,
};

createApp(App).mount('#app');

