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

async function api(path, { method = 'GET', body, form } = {}) {
  const headers = { Authorization: `Bearer ${store.token}` };
  let payload;
  if (form) { payload = form; }
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch(API + path, { method, headers, body: payload });
  let data;
  try { data = await res.json(); } catch { data = { code: 1, message: `网络错误 (${res.status})` }; }
  if (data.code === 401) { logout(); throw new Error(data.message); }
  if (data.code !== 0) { toast(data.message || '操作失败', 'error'); throw new Error(data.message); }
  return data.data;
}

function logout() {
  store.token = '';
  localStorage.removeItem('aplus_admin_token');
  localStorage.removeItem('aplus_admin_user');
}

const yuan = (fen) => (Number(fen || 0) / 100).toFixed(2).replace(/\.00$/, '');
const yuan2 = (fen) => (Number(fen || 0) / 100).toFixed(2);
const toFen = (y) => Math.round(Number(y || 0) * 100);
const hm = (s) => (s ? s.slice(11, 16) : '—');
const md = (s) => (s ? s.slice(5, 16) : '—');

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
    : `¥${yuan(c.value)}`;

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
          <div class="login-logo-icon"><span class="icon filled sz24">{{ IC.local_cafe }}</span></div>
          <div class="login-logo-text">
            <h1>阿普拉斯咖啡</h1>
            <p>APLUS CAFÉ · 门店管理系统</p>
          </div>
        </div>
        <form class="login-fields" @submit.prevent="submit">
          <div class="field">
            <label>账号</label>
            <input class="input-outlined" v-model.trim="f.username" autocomplete="username" placeholder="admin" />
          </div>
          <div class="field">
            <label>密码</label>
            <input class="input-outlined" v-model="f.password" type="password" autocomplete="current-password" placeholder="••••••••" />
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

/* ==================== Dashboard ==================== */
const Dashboard = {
  emits: ['go'],
  setup(_p, { emit }) {
    const d = ref(null);
    const isOpen = ref(true);
    async function load() {
      d.value = await api('/dashboard');
      isOpen.value = d.value.isOpen;
    }
    async function toggleOpen() {
      await api('/settings', { method: 'PUT', body: { is_open: isOpen.value ? '0' : '1' } });
      isOpen.value = !isOpen.value;
      toast(isOpen.value ? '已开始营业 ☕' : '已暂停接单');
    }
    const maxRev = computed(() => Math.max(1, ...(d.value?.days || []).map((x) => x.revenue)));
    const delta = (a, b) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);
    const hourBars = computed(() => {
      const arr = [];
      for (let h = 7; h <= 21; h++) arr.push({ h, n: d.value?.hours?.find((x) => x.h === h)?.n || 0 });
      return arr;
    });
    const maxHour = computed(() => Math.max(1, ...hourBars.value.map((x) => x.n)));
    let tmr;
    onMounted(() => { load(); tmr = setInterval(load, 30000); });
    onUnmounted(() => clearInterval(tmr));
    return { d, isOpen, yuan, yuan2, maxRev, delta, toggleOpen, hourBars, maxHour, emit, IC };
  },
  template: `
  <div v-if="d">
    <!-- stats -->
    <div class="stats-grid mb-20">
      <div class="card-elevated card-padded stat-card">
        <div class="stat-label"><span class="icon sz18">{{ IC.monetization_on }}</span> 今日营业额</div>
        <div class="stat-value tabular">¥{{ yuan(d.today.revenue) }}</div>
        <div class="stat-delta" v-if="delta(d.today.revenue, d.yesterday.revenue) !== null"
          :class="delta(d.today.revenue, d.yesterday.revenue) >= 0 ? 'delta-up' : 'delta-down'">
          <span class="icon sz18">{{ delta(d.today.revenue,d.yesterday.revenue) >= 0 ? IC.trending_up : IC.trending_down }}</span>
          较昨日 {{ delta(d.today.revenue,d.yesterday.revenue) >= 0 ? '+' : '' }}{{ delta(d.today.revenue,d.yesterday.revenue) }}%
        </div>
        <div class="stat-delta delta-flat" v-else><span class="icon sz18">{{ IC.trending_up }}</span> 昨日 ¥{{ yuan(d.yesterday.revenue) }}</div>
      </div>
      <div class="card-elevated card-padded stat-card">
        <div class="stat-label"><span class="icon sz18">{{ IC.receipt_long }}</span> 今日订单</div>
        <div class="stat-value">{{ d.today.orders }}</div>
        <div class="stat-delta delta-flat">昨日 {{ d.yesterday.orders }} 单</div>
      </div>
      <div class="card-elevated card-padded stat-card" style="cursor:pointer" @click="emit('go','orders')">
        <div class="stat-label"><span class="icon sz18">{{ IC.hourglass_top }}</span> 待制作 · 待取餐</div>
        <div class="stat-value">{{ d.pending }} <span style="font-size:20px;color:var(--md-outline)">/ {{ d.ready }}</span></div>
        <div class="stat-delta" style="color:var(--md-primary)"><span class="icon sz18">{{ IC.arrow_forward }}</span> 去出餐看板</div>
      </div>
      <div class="card-elevated card-padded stat-card">
        <div class="stat-label"><span class="icon sz18">{{ IC.loyalty }}</span> 今日让利 · 新增顾客</div>
        <div class="stat-value tabular">¥{{ yuan(d.today.discount) }}</div>
        <div class="stat-delta delta-flat"><span class="icon sz18">{{ IC.person_add }}</span> 今日新增 {{ d.newUsers }} 人</div>
      </div>
    </div>

    <!-- open/close + charts -->
    <div class="charts-row mb-16">
      <div class="card-elevated card-padded">
        <div class="flex items-center mb-12 gap-12">
          <span class="title-sm flex-1">近 14 天营业额</span>
          <label class="m3-switch" @click.prevent="toggleOpen">
            <input type="checkbox" :checked="isOpen" @change="toggleOpen" />
            <div class="m3-switch-track"></div>
            <span class="label-md" :style="{color: isOpen ? 'var(--md-tertiary)' : 'var(--md-outline)'}">{{ isOpen ? '营业中' : '休息中' }}</span>
          </label>
        </div>
        <div class="bar-chart">
          <div class="bar-col" :class="{today: i===d.days.length-1}" v-for="(x,i) in d.days" :key="x.date"
            :title="x.date + ' ¥' + yuan(x.revenue)">
            <span class="bar-val" v-if="x.revenue">{{ yuan(x.revenue) }}</span>
            <div class="bar-fill" :style="{height: (x.revenue / maxRev * 100) + '%'}"></div>
            <span class="bar-label">{{ x.date.slice(5) }}</span>
          </div>
        </div>
      </div>
      <div class="card-elevated card-padded">
        <div class="title-sm mb-12">近 30 天热销</div>
        <ul class="rank-list" v-if="d.top.length">
          <li v-for="(t,i) in d.top" :key="t.name">
            <div class="rank-no">{{ i+1 }}</div>
            <span class="flex-1 body-md">{{ t.name }}</span>
            <span class="label-sm muted">{{ t.qty }} 杯</span>
          </li>
        </ul>
        <div class="empty-state" v-else><span class="icon">{{ IC.bar_chart }}</span>暂无数据</div>
      </div>
    </div>

    <!-- hour chart -->
    <div class="card-elevated card-padded">
      <div class="title-sm mb-12">近 7 天高峰时段</div>
      <div class="bar-chart" style="height:100px">
        <div class="bar-col" v-for="x in hourBars" :key="x.h">
          <span class="bar-val" v-if="x.n">{{ x.n }}</span>
          <div class="bar-fill" :style="{height: (x.n/maxHour*100)+'%', background:'var(--md-secondary-cont)'}"></div>
          <span class="bar-label">{{ x.h }}点</span>
        </div>
      </div>
    </div>
  </div>`,
};

/* ==================== Order detail dialog ==================== */
const OrderDetail = {
  props: ['id'],
  emits: ['close', 'changed'],
  setup(props, { emit }) {
    const o = ref(null);
    async function load() { o.value = await api(`/orders/${props.id}`); }
    async function act(path, body, msg) {
      await api(`/orders/${props.id}/${path}`, { method: 'POST', body: body || {} });
      toast(msg); await load(); emit('changed');
    }
    async function refund() {
      const manual = o.value.payType === 'mock' ? true
        : !confirm('通过易支付原路退款？\n确定 = 调用易支付退款接口\n取消 = 已线下退款（仅标记）');
      if (!confirm(`确认退款 ¥${yuan2(o.value.total)}？`)) return;
      act('refund', { manual }, '退款完成');
    }
    async function cancelOrder() {
      const r = prompt('取消原因', '商家取消');
      if (r !== null) act('cancel', { reason: r }, '已取消');
    }
    onMounted(load);
    return { o, act, refund, cancelOrder, yuan2, STATUS, PAY, IC };
  },
  template: `
  <div class="scrim" @click.self="$emit('close')">
    <div class="dialog wide" v-if="o">
      <div class="dialog-header">
        <h3>
          <span v-if="o.pickupNo" style="font-size:28px;font-weight:700;margin-right:10px">{{ o.pickupNo }}</span>
          <span class="status-chip" :class="STATUS[o.status]?.cls">{{ STATUS[o.status]?.text }}</span>
        </h3>
        <button class="icon-btn" @click="$emit('close')"><span class="icon">{{ IC.close }}</span></button>
      </div>
      <div class="dialog-body">
        <dl class="kv-list">
          <dt>订单号</dt><dd class="label-sm muted">{{ o.orderNo }}</dd>
          <dt>顾客</dt><dd>{{ o.user?.nickname || '微信用户' }} <span class="muted">#{{ o.user?.id }}</span> <span v-if="o.user?.phone">· {{ o.user.phone }}</span></dd>
          <dt>商品</dt>
          <dd>
            <div v-for="i in o.items" :key="i.name+i.spec" class="flex gap-8 items-center" style="padding:3px 0">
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
      <div class="dialog-footer">
        <button class="btn btn-outlined" v-if="o.status==='pending'" @click="act('sync',{},'补单成功')">
          <span class="icon">{{ IC.sync }}</span>向易支付查单
        </button>
        <button class="btn btn-error" v-if="o.status==='pending'" @click="cancelOrder">
          <span class="icon">{{ IC.cancel }}</span>取消
        </button>
        <button class="btn btn-error" v-if="['paid','making','ready','completed'].includes(o.status)" @click="refund">
          <span class="icon">{{ IC.currency_exchange }}</span>退款
        </button>
        <button class="btn btn-filled" v-if="o.status==='paid'" @click="act('advance',{to:'making'},'开始制作')">
          <span class="icon">{{ IC.local_cafe }}</span>开始制作
        </button>
        <button class="btn btn-filled" v-if="o.status==='making'" @click="act('advance',{to:'ready'},'已叫号')">
          <span class="icon">{{ IC.notifications_active }}</span>完成 · 叫号
        </button>
        <button class="btn btn-filled" v-if="o.status==='ready'" @click="act('advance',{to:'completed'},'已取餐')">
          <span class="icon">{{ IC.check_circle }}</span>确认取餐
        </button>
      </div>
    </div>
  </div>`,
};

/* ==================== Orders ==================== */
const Orders = {
  components: { OrderDetail },
  setup() {
    const mode = ref('board');
    const board = reactive({ paid: [], making: [], ready: [] });
    const q = reactive({ status: 'all', keyword: '', date: '', page: 1 });
    const list = ref({ total: 0, list: [] });
    const detail = ref(0);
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
      const [a, b] = await Promise.all([
        api('/orders?status=todo&size=100'),
        api('/orders?status=ready&size=100'),
      ]);
      const todo = a.list.slice().reverse();
      board.paid = todo.filter((o) => o.status === 'paid');
      board.making = todo.filter((o) => o.status === 'making');
      board.ready = b.list.slice().reverse();
      const ids = new Set(board.paid.map((o) => o.id));
      if (prevIds && [...ids].some((id) => !prevIds.has(id))) { beep(); toast('有新订单 ☕'); }
      prevIds = ids;
    }

    async function loadList() {
      const p = new URLSearchParams({ status: q.status, keyword: q.keyword, date: q.date, page: q.page, size: 20 });
      list.value = await api(`/orders?${p}`);
    }

    const load = () => mode.value === 'board' ? loadBoard() : loadList();

    async function advance(o, to) { await api(`/orders/${o.id}/advance`, { method: 'POST', body: { to } }); loadBoard(); }

    function search() { q.page = 1; loadList(); }

    watch(mode, load);
    let tmr;
    onMounted(() => { load(); tmr = setInterval(() => mode.value === 'board' && loadBoard(), 8000); });
    onUnmounted(() => clearInterval(tmr));

    const pages = computed(() => Math.max(1, Math.ceil(list.value.total / 20)));
    const counts = computed(() => ({ todo: board.paid.length + board.making.length, ready: board.ready.length }));

    return { mode, board, q, list, detail, advance, search, loadList, load, pages, counts, yuan2, hm, md, STATUS, PAY, IC };
  },
  template: `
  <div>
    <!-- tabs -->
    <div class="m3-tabs mb-16">
      <div class="m3-tab" :class="{active: mode==='board'}" @click="mode='board'">
        <span class="icon">{{ IC.grid_view }}</span>出餐看板
        <span class="n" v-if="counts.todo + counts.ready">{{ counts.todo + counts.ready }}</span>
      </div>
      <div class="m3-tab" :class="{active: mode==='list'}" @click="mode='list'">
        <span class="icon">{{ IC.format_list_bulleted }}</span>全部订单
      </div>
    </div>

    <!-- board -->
    <div v-if="mode==='board'" class="kanban">
      <div v-for="col in [
        {key:'paid',  label:'待制作', icon:IC.hourglass_top,  color:'#e65100'},
        {key:'making',label:'制作中',  icon:IC.local_cafe,     color:'var(--md-primary)'},
        {key:'ready', label:'待取餐', icon:IC.notifications_active, color:'var(--md-tertiary)'}]" :key="col.key">
        <div class="kanban-col-header">
          <span class="icon" :style="{color: col.color}">{{ col.icon }}</span>
          <span class="title-sm">{{ col.label }}</span>
          <span class="tag-chip" :style="board[col.key].length ? 'background:var(--md-primary-container);color:var(--md-on-primary-cont)' : ''">{{ board[col.key].length }}</span>
        </div>
        <div class="order-card" :class="col.key" v-for="o in board[col.key]" :key="o.id">
          <div class="order-card-top">
            <span class="pickup-no">{{ o.pickupNo }}</span>
            <span class="muted body-sm">{{ o.user?.nickname }}</span>
            <span class="order-time">{{ hm(o.paidAt) }}</span>
          </div>
          <ul class="order-items">
            <li v-for="i in o.items" :key="i.name">
              <span class="qty">{{ i.qty }}×</span>
              <div><span>{{ i.name }}</span><small class="spec">{{ i.spec }}</small></div>
            </li>
          </ul>
          <div class="order-remark" v-if="o.remark"><span class="icon sz18">{{ IC.rate_review }}</span> {{ o.remark }}</div>
          <div class="order-actions">
            <button class="btn btn-outlined sm" @click="detail=o.id"><span class="icon">{{ IC.info }}</span>详情</button>
            <button class="btn btn-tonal sm" v-if="o.status!=='ready'" @click="advance(o,'ready')"><span class="icon">{{ IC.notifications_active }}</span>叫号</button>
            <button class="btn btn-filled sm" v-if="o.status==='paid'" @click="advance(o,'making')"><span class="icon">{{ IC.local_cafe }}</span>开始制作</button>
            <button class="btn btn-filled sm" v-if="o.status==='ready'" @click="advance(o,'completed')"><span class="icon">{{ IC.check_circle }}</span>已取餐</button>
          </div>
        </div>
        <div class="empty-state" v-if="!board[col.key].length" style="padding:24px 0">
          <span class="icon">{{ IC.check_circle }}</span>暂无
        </div>
      </div>
    </div>

    <!-- list -->
    <div v-else>
      <div class="filter-bar">
        <select class="input-outlined" v-model="q.status" @change="search" style="width:140px">
          <option value="all">全部状态</option>
          <option v-for="(v,k) in STATUS" :value="k">{{ v.text }}</option>
        </select>
        <input class="input-outlined" type="date" v-model="q.date" @change="search" style="width:160px" />
        <input class="input-outlined" v-model.trim="q.keyword" placeholder="订单号 / 取餐号 / 昵称 / 手机" @keyup.enter="search" style="width:260px" />
        <button class="btn btn-filled sm" @click="search"><span class="icon">{{ IC.search }}</span>搜索</button>
        <a class="btn btn-outlined sm" href="/board" target="_blank"><span class="icon">{{ IC.open_in_new }}</span>取餐大屏</a>
      </div>
      <div class="card-outlined">
        <table class="data-table">
          <thead><tr>
            <th>取餐号</th><th>下单时间</th><th>顾客</th><th>商品</th><th>实付</th><th>支付方式</th><th>状态</th>
          </tr></thead>
          <tbody>
            <tr class="hoverable" v-for="o in list.list" :key="o.id" @click="detail=o.id">
              <td><strong>{{ o.pickupNo || '—' }}</strong></td>
              <td class="muted body-sm">{{ md(o.createdAt) }}</td>
              <td>
                <div>{{ o.user?.nickname || '微信用户' }}</div>
                <div class="muted body-sm">{{ o.user?.phone }}</div>
              </td>
              <td class="body-sm">{{ o.items.map(i => i.name + '×' + i.qty).join(' · ') }}</td>
              <td class="tabular"><strong>¥{{ yuan2(o.total) }}</strong><div class="muted body-sm" v-if="o.discount">优惠 ¥{{ yuan2(o.discount) }}</div></td>
              <td class="muted body-sm">{{ PAY[o.payType] || '—' }}</td>
              <td><span class="status-chip" :class="STATUS[o.status]?.cls">{{ STATUS[o.status]?.text }}</span></td>
            </tr>
          </tbody>
        </table>
        <div class="empty-state" v-if="!list.list.length"><span class="icon">{{ IC.receipt_long }}</span>没有符合条件的订单</div>
        <div class="pager" style="padding:12px 16px" v-if="list.total > 20">
          <span class="page-info">共 {{ list.total }} 条</span>
          <button class="btn btn-outlined sm" :disabled="q.page<=1" @click="q.page--;loadList()"><span class="icon">{{ IC.arrow_back }}</span></button>
          <span class="label-md">{{ q.page }} / {{ pages }}</span>
          <button class="btn btn-outlined sm" :disabled="q.page>=pages" @click="q.page++;loadList()"><span class="icon">{{ IC.arrow_forward }}</span></button>
        </div>
      </div>
    </div>

    <OrderDetail v-if="detail" :id="detail" @close="detail=0" @changed="load" />
  </div>`,
};

/* ==================== Product form dialog ==================== */
const PRESETS = {
  温度: { name:'温度', multi:false, required:true, items:[{name:'冰',price:'0'},{name:'热',price:'0'}] },
  甜度: { name:'甜度', multi:false, required:true, items:[{name:'标准糖',price:'0'},{name:'少糖',price:'0'},{name:'不另外加糖',price:'0'}] },
  加料: { name:'加料', multi:true,  required:false, items:[{name:'加一份浓缩',price:'5'}] },
  奶: { name:'奶', multi:false, required:true, items:[{name:'牛奶',price:'0'},{name:'燕麦奶',price:'3'}] },
};
const emptyProduct = () => ({ id:0, categoryId:'', name:'', nameEn:'', description:'', price:'', image:'', tags:[], options:[], status:'on', sort:0 });

const ProductForm = {
  props: ['value', 'categories'],
  emits: ['close', 'saved'],
  setup(props, { emit }) {
    const v = props.value;
    const f = reactive({
      ...v,
      price: v.price ? yuan(v.price) : '',
      tagsText: (v.tags || []).join(' '),
      options: JSON.parse(JSON.stringify(v.options || [])).map((g) => ({
        ...g, items: g.items.map((i) => ({ ...i, price: yuan(i.price) })),
      })),
    });
    const uploading = ref(false);
    async function upload(e) {
      const file = e.target.files[0]; if (!file) return;
      const form = new FormData(); form.append('file', file);
      uploading.value = true;
      try { f.image = (await api('/upload', { method:'POST', form })).url; }
      finally { uploading.value = false; e.target.value = ''; }
    }
    const addGroup = (preset) => f.options.push(JSON.parse(JSON.stringify(
      preset || { name:'', multi:false, required:true, items:[{name:'',price:'0'}] }
    )));
    async function save() {
      const body = {
        ...f,
        price: toFen(f.price),
        tags: f.tagsText.split(/[\s,，]+/).filter(Boolean),
        options: f.options.map((g) => ({
          ...g, items: g.items.filter((i) => i.name).map((i) => ({ name: i.name, price: toFen(i.price) })),
        })),
      };
      if (f.id) await api(`/products/${f.id}`, { method:'PUT', body });
      else await api('/products', { method:'POST', body });
      toast('已保存'); emit('saved');
    }
    return { f, upload, uploading, addGroup, save, PRESETS, IC };
  },
  template: `
  <div class="scrim" @click.self="$emit('close')">
    <div class="dialog full">
      <div class="dialog-header">
        <h3>{{ f.id ? '编辑商品' : '新增商品' }}</h3>
        <button class="icon-btn" @click="$emit('close')"><span class="icon">{{ IC.close }}</span></button>
      </div>
      <div class="dialog-body">
        <div class="form-grid">
          <!-- image -->
          <div class="span2 img-uploader">
            <div class="img-preview">
              <img v-if="f.image" :src="f.image" style="width:100%;height:100%;object-fit:cover" />
              <span v-else class="icon" style="font-size:36px;color:var(--md-outline)">{{ IC.emoji_food_beverage }}</span>
            </div>
            <div>
              <label class="btn btn-outlined" style="cursor:pointer">
                <span class="icon">{{ uploading ? IC.sync : IC.upload }}</span>
                {{ uploading ? '上传中…' : '上传图片' }}
                <input type="file" accept="image/*" hidden @change="upload" />
              </label>
              <button v-if="f.image" class="btn btn-text" @click="f.image=''"><span class="icon">{{ IC.delete }}</span>移除</button>
              <div class="muted body-sm mt-4">建议 1:1，3MB 以内（PNG / JPG / WebP）</div>
            </div>
          </div>
          <!-- name -->
          <div class="field">
            <label>商品名称 *</label>
            <input class="input-outlined" v-model.trim="f.name" placeholder="如：生椰拿铁" />
          </div>
          <div class="field">
            <label>英文名</label>
            <input class="input-outlined" v-model.trim="f.nameEn" placeholder="Coconut Latte" />
          </div>
          <div class="field">
            <label>分类 *</label>
            <select class="input-outlined" v-model="f.categoryId">
              <option value="" disabled>请选择</option>
              <option v-for="c in categories" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="field">
            <label>基础价格（元）*</label>
            <input class="input-outlined" v-model="f.price" type="number" step="0.1" min="0" />
          </div>
          <div class="field span2">
            <label>描述</label>
            <input class="input-outlined" v-model="f.description" placeholder="一句话介绍口味特点" />
          </div>
          <div class="field">
            <label>标签（空格分隔）</label>
            <input class="input-outlined" v-model="f.tagsText" placeholder="招牌 新品 人气" />
          </div>
          <div class="field flex gap-8 items-center" style="flex-direction:row;padding-top:20px">
            <div class="field flex-1">
              <label>状态</label>
              <select class="input-outlined" v-model="f.status">
                <option value="on">在售</option>
                <option value="soldout">售罄</option>
                <option value="off">下架</option>
              </select>
            </div>
            <div class="field" style="width:100px">
              <label>排序</label>
              <input class="input-outlined" v-model.number="f.sort" type="number" />
            </div>
          </div>
          <!-- options -->
          <div class="span2">
            <div class="label-lg mb-8">规格选项</div>
            <div class="opt-group-card" v-for="(g, gi) in f.options" :key="gi">
              <div class="row">
                <input class="input-outlined flex-1" v-model.trim="g.name" placeholder="规格名，如 温度" />
                <label style="display:flex;align-items:center;gap:4px;font-size:13px;white-space:nowrap">
                  <input type="checkbox" v-model="g.multi" />可多选
                </label>
                <label style="display:flex;align-items:center;gap:4px;font-size:13px;white-space:nowrap">
                  <input type="checkbox" v-model="g.required" />必选
                </label>
                <button class="btn btn-text btn-error sm" @click="f.options.splice(gi,1)"><span class="icon">{{ IC.delete }}</span></button>
              </div>
              <div class="opt-item-row" v-for="(it, ii) in g.items" :key="ii">
                <input class="input-outlined" v-model.trim="it.name" placeholder="选项名" />
                <input class="input-outlined price-input" v-model="it.price" type="number" step="0.5" placeholder="加价(元)" />
                <button class="icon-btn" @click="g.items.splice(ii,1)"><span class="icon sz18">{{ IC.close }}</span></button>
              </div>
              <button class="btn btn-text sm" @click="g.items.push({name:'',price:'0'})"><span class="icon">{{ IC.add }}</span>添加选项</button>
            </div>
            <div class="flex gap-8 mt-8" style="flex-wrap:wrap">
              <button class="btn btn-outlined sm" @click="addGroup()"><span class="icon">{{ IC.add }}</span>自定义规格</button>
              <button class="chip" v-for="(p,k) in PRESETS" @click="addGroup(p)">+ {{ k }}</button>
            </div>
            <div class="muted body-sm mt-4">单选必选组默认选中第一项；加价单位为元。</div>
          </div>
        </div>
      </div>
      <div class="dialog-footer">
        <button class="btn btn-outlined" @click="$emit('close')">取消</button>
        <button class="btn btn-filled" @click="save"><span class="icon">{{ IC.save }}</span>保存</button>
      </div>
    </div>
  </div>`,
};

/* ==================== Products ==================== */
const Products = {
  components: { ProductForm },
  setup() {
    const cats = ref([]);
    const list = ref([]);
    const curCat = ref(0);
    const editing = ref(null);
    const catEdit = ref(null);
    async function load() {
      [cats.value, list.value] = await Promise.all([api('/categories'), api('/products')]);
    }
    const shown = computed(() => curCat.value ? list.value.filter((p) => p.categoryId === curCat.value) : list.value);
    const catName = (id) => cats.value.find((c) => c.id === id)?.name || '';
    async function setStatus(p, s) { await api(`/products/${p.id}/status`, { method:'PATCH', body:{status:s} }); p.status = s; }
    async function remove(p) { if (confirm(`删除「${p.name}」？`)) { await api(`/products/${p.id}`, { method:'DELETE' }); load(); } }
    async function saveCat() {
      const c = catEdit.value;
      if (c.id) await api(`/categories/${c.id}`, { method:'PUT', body:c });
      else await api('/categories', { method:'POST', body:c });
      catEdit.value = null; toast('已保存'); load();
    }
    async function removeCat(c) {
      if (confirm(`删除分类「${c.name}」？`)) { await api(`/categories/${c.id}`, { method:'DELETE' }); curCat.value = 0; load(); }
    }
    onMounted(load);
    return { cats, list, curCat, shown, editing, catEdit, load, catName, setStatus, remove, saveCat, removeCat, yuan, emptyProduct, IC };
  },
  template: `
  <div>
    <div class="flex items-center gap-12 mb-16">
      <span class="title-lg flex-1">菜单管理</span>
      <span class="muted body-sm">{{ list.length }} 个商品</span>
      <button class="btn btn-outlined" @click="catEdit={name:'',name_en:'',note:'',sort:0}">
        <span class="icon">{{ IC.add }}</span>分类
      </button>
      <button class="btn btn-filled" @click="editing={...emptyProduct(), categoryId: curCat || ''}">
        <span class="icon">{{ IC.add }}</span>新增商品
      </button>
    </div>

    <!-- category chips -->
    <div class="filter-bar mb-12">
      <div class="chip" :class="{active: !curCat}" @click="curCat=0">
        <span class="icon">{{ IC.apps }}</span>全部
      </div>
      <div class="chip" :class="{active: curCat===c.id}" v-for="c in cats" :key="c.id" @click="curCat=c.id">
        {{ c.name }} <span style="opacity:.6">{{ c.count }}</span>
        <template v-if="curCat===c.id">
          <span class="icon sz18" @click.stop="catEdit={...c}" style="margin-left:2px">{{ IC.edit }}</span>
        </template>
      </div>
    </div>

    <div class="card-outlined">
      <table class="data-table">
        <thead><tr>
          <th style="width:64px"></th><th>商品</th><th>分类</th><th>价格</th><th>规格</th><th>已售</th><th>状态</th><th style="text-align:right">操作</th>
        </tr></thead>
        <tbody>
          <tr v-for="p in shown" :key="p.id">
            <td>
              <div class="product-thumb">
                <img v-if="p.image" :src="p.image" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" />
                <span v-else class="icon" style="color:var(--md-outline)">{{ IC.emoji_food_beverage }}</span>
              </div>
            </td>
            <td>
              <strong>{{ p.name }}</strong>
              <span class="tag-chip primary" v-for="t in p.tags" :key="t" style="margin-left:4px">{{ t }}</span>
              <div class="muted body-sm">{{ p.nameEn }}</div>
            </td>
            <td class="muted body-sm">{{ catName(p.categoryId) }}</td>
            <td class="tabular"><strong>¥{{ yuan(p.price) }}</strong></td>
            <td class="muted body-sm">{{ p.options.map(g=>g.name).join(' / ') || '—' }}</td>
            <td class="muted">{{ p.sold }}</td>
            <td>
              <select :value="p.status" @change="setStatus(p,$event.target.value)" class="input-outlined" style="width:88px;padding:6px 10px">
                <option value="on">在售</option><option value="soldout">售罄</option><option value="off">下架</option>
              </select>
            </td>
            <td style="text-align:right;white-space:nowrap">
              <button class="btn btn-outlined sm" @click="editing=p"><span class="icon">{{ IC.edit }}</span></button>
              <button class="btn btn-text sm" style="color:var(--md-error)" @click="remove(p)"><span class="icon">{{ IC.delete }}</span></button>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="empty-state" v-if="!shown.length"><span class="icon">{{ IC.restaurant_menu }}</span>还没有商品</div>
    </div>

    <ProductForm v-if="editing" :value="editing" :categories="cats" @close="editing=null" @saved="editing=null;load()" />

    <!-- cat dialog -->
    <div class="scrim" v-if="catEdit" @click.self="catEdit=null">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ catEdit.id ? '编辑分类' : '新增分类' }}</h3>
          <button class="icon-btn" @click="catEdit=null"><span class="icon">{{ IC.close }}</span></button>
        </div>
        <div class="dialog-body">
          <div class="form-grid">
            <div class="field"><label>分类名称 *</label><input class="input-outlined" v-model.trim="catEdit.name" /></div>
            <div class="field"><label>英文名</label><input class="input-outlined" v-model.trim="catEdit.name_en" /></div>
            <div class="field span2"><label>说明</label><input class="input-outlined" v-model.trim="catEdit.note" placeholder="如：仅冰饮 · 无热款" /></div>
            <div class="field"><label>排序</label><input class="input-outlined" v-model.number="catEdit.sort" type="number" /></div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-outlined" @click="catEdit=null">取消</button>
          <button class="btn btn-filled" @click="saveCat"><span class="icon">{{ IC.save }}</span>保存</button>
          <button v-if="catEdit.id" class="btn btn-text" style="color:var(--md-error);margin-right:auto;order:-1" @click="removeCat(catEdit)"><span class="icon">{{ IC.delete }}</span>删除分类</button>
        </div>
      </div>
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
    async function load() { [list.value, sett.value] = await Promise.all([api('/coupons'), api('/settings')]); }
    function edit(c) {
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
    const fmtDt = (s) => (s ? `${s.replace('T',' ')}${s.length===16?':00':''}` : null);
    async function save() {
      const c = editing.value;
      const body = { ...c, value: c.type==='cash'?toFen(c.value):Number(c.value), maxOff:toFen(c.maxOff), minAmount:toFen(c.minAmount), startAt:fmtDt(c.startAt), endAt:fmtDt(c.endAt) };
      if (c.id) await api(`/coupons/${c.id}`, { method:'PUT', body });
      else await api('/coupons', { method:'POST', body });
      editing.value = null; toast('已保存'); load();
    }
    async function remove(c) {
      if (!confirm(`删除「${c.name}」？`)) return;
      const r = await api(`/coupons/${c.id}`, { method:'DELETE' });
      toast(r.disabled ? '已有用户领取，改为停用' : '已删除'); load();
    }
    async function toggle(c) {
      await api(`/coupons/${c.id}`, { method:'PUT', body:{...c, active:!c.active} }); load();
    }
    async function gift(c) {
      const ids = prompt(`发放「${c.name}」\n输入用户 ID（逗号分隔），空=全部：`, '');
      if (ids === null) return;
      const userIds = ids.split(/[,，\s]+/).filter(Boolean).map(Number);
      if (!userIds.length && !confirm('确定发给全部用户？')) return;
      const r = await api(`/coupons/${c.id}/gift`, { method:'POST', body:{ userIds } });
      toast(`成功发放 ${r.success} 张${r.failed ? `，失败 ${r.failed}` : ''}`); load();
    }
    async function setNewbie(c) {
      const id = String(sett.value.newbie_coupon_id) === String(c.id) ? '' : c.id;
      await api('/settings', { method:'PUT', body:{ newbie_coupon_id: id } });
      toast(id ? '已设为新人券' : '已取消新人券'); load();
    }
    onMounted(load);
    return { list, editing, edit, save, remove, toggle, gift, setNewbie, sett, yuan, yuan2, couponFace, IC };
  },
  template: `
  <div>
    <div class="flex items-center gap-12 mb-20">
      <span class="title-lg flex-1">优惠券</span>
      <span class="muted body-sm">{{ list.length }} 张</span>
      <button class="btn btn-filled" @click="edit()"><span class="icon">{{ IC.add }}</span>新建优惠券</button>
    </div>

    <div class="coupon-grid">
      <div class="coupon-card" :class="{disabled: !c.active}" v-for="c in list" :key="c.id">
        <div class="coupon-left">
          <div class="coupon-face">
            <template v-if="c.type==='discount'">{{ (c.value/10).toFixed(1).replace(/\.0$/,'') }}<small>折</small></template>
            <template v-else>¥<span style="font-size:22px">{{ (c.value/100).toFixed(0) }}</span></template>
          </div>
          <div class="coupon-cond">{{ c.minAmount ? '满' + (c.minAmount/100).toFixed(0) : '无门槛' }}</div>
        </div>
        <div class="coupon-right">
          <div class="coupon-name">
            {{ c.name }}
            <span class="tag-chip tertiary" v-if="String(sett.newbie_coupon_id)===String(c.id)">新人券</span>
            <span class="tag-chip secondary" v-if="c.claimable">领券中心</span>
            <span class="tag-chip" v-if="c.code">码：{{ c.code }}</span>
            <span class="tag-chip error" v-if="!c.active">已停用</span>
          </div>
          <div class="coupon-meta">
            已发 {{ c.issued }}{{ c.total ? ' / ' + c.total : '' }} · 已用 {{ c.used }} · 有效 {{ c.validDays || '长期' }}{{ c.validDays ? '天' : '' }}
            {{ c.endAt ? ' · 截止 ' + c.endAt.slice(0,10) : '' }}
            <div v-if="c.description" class="mt-4">{{ c.description }}</div>
          </div>
          <div class="coupon-actions">
            <button class="btn btn-outlined sm" @click="edit(c)"><span class="icon">{{ IC.edit }}</span>编辑</button>
            <button class="btn btn-outlined sm" @click="gift(c)"><span class="icon">{{ IC.send }}</span>发券</button>
            <button class="btn btn-tonal sm" @click="setNewbie(c)">{{ String(sett.newbie_coupon_id)===String(c.id) ? '取消新人' : '设新人券' }}</button>
            <button class="btn btn-outlined sm" @click="toggle(c)">{{ c.active ? '停用' : '启用' }}</button>
            <button class="btn btn-text sm" style="color:var(--md-error)" @click="remove(c)"><span class="icon">{{ IC.delete }}</span></button>
          </div>
        </div>
      </div>
    </div>
    <div class="empty-state" v-if="!list.length"><span class="icon">{{ IC.loyalty }}</span>还没有优惠券</div>

    <!-- edit dialog -->
    <div class="scrim" v-if="editing" @click.self="editing=null">
      <div class="dialog wide">
        <div class="dialog-header">
          <h3>{{ editing.id ? '编辑优惠券' : '新建优惠券' }}</h3>
          <button class="icon-btn" @click="editing=null"><span class="icon">{{ IC.close }}</span></button>
        </div>
        <div class="dialog-body">
          <div class="form-grid">
            <div class="field span2"><label>名称 *</label><input class="input-outlined" v-model.trim="editing.name" placeholder="如：满 30 减 6" /></div>
            <div class="field">
              <label>类型</label>
              <select class="input-outlined" v-model="editing.type"><option value="cash">满减券</option><option value="discount">折扣券</option></select>
            </div>
            <div class="field" v-if="editing.type==='cash'">
              <label>减免金额（元）*</label><input class="input-outlined" v-model="editing.value" type="number" step="0.5" />
            </div>
            <div class="field" v-else>
              <label>折扣值（10~99，85=8.5折）*</label><input class="input-outlined" v-model="editing.value" type="number" placeholder="85" />
            </div>
            <div class="field"><label>使用门槛（元，0=无门槛）</label><input class="input-outlined" v-model="editing.minAmount" type="number" placeholder="0" /></div>
            <div class="field" v-if="editing.type==='discount'"><label>最高优惠（元，0=不封顶）</label><input class="input-outlined" v-model="editing.maxOff" type="number" placeholder="0" /></div>
            <div class="field"><label>发放总量（0=不限）</label><input class="input-outlined" v-model.number="editing.total" type="number" /></div>
            <div class="field"><label>每人限领（0=不限）</label><input class="input-outlined" v-model.number="editing.perUser" type="number" /></div>
            <div class="field"><label>有效天数（0=长期）</label><input class="input-outlined" v-model.number="editing.validDays" type="number" /></div>
            <div class="field"><label>活动开始</label><input class="input-outlined" v-model="editing.startAt" type="datetime-local" /></div>
            <div class="field"><label>活动截止</label><input class="input-outlined" v-model="editing.endAt" type="datetime-local" /></div>
            <div class="field"><label>兑换码（选填）</label><input class="input-outlined" v-model.trim="editing.code" placeholder="APLUS2026" /></div>
            <div class="field span2"><label>说明</label><input class="input-outlined" v-model="editing.description" /></div>
            <div class="span2 flex gap-20">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" v-model="editing.claimable" />在小程序领券中心展示</label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" v-model="editing.active" />启用</label>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn btn-outlined" @click="editing=null">取消</button>
          <button class="btn btn-filled" @click="save"><span class="icon">{{ IC.save }}</span>保存</button>
        </div>
      </div>
    </div>
  </div>`,
};

/* ==================== Users ==================== */
const Users = {
  setup() {
    const q = reactive({ keyword:'', role:'', page:1 });
    const data = ref({ total:0, list:[] });
    async function load() { data.value = await api(`/users?${new URLSearchParams(q)}`); }
    async function setRole(u) {
      const role = u.role === 'staff' ? 'customer' : 'staff';
      if (!confirm(role === 'staff' ? `将「${u.nickname||'用户#'+u.id}」设为店员？\n店员可在小程序进入出餐台。` : '取消店员身份？')) return;
      await api(`/users/${u.id}/role`, { method:'PATCH', body:{ role } }); load();
    }
    onMounted(load);
    const pages = computed(() => Math.max(1, Math.ceil(data.value.total / 20)));
    return { q, data, load, setRole, yuan, pages, IC };
  },
  template: `
  <div>
    <div class="flex items-center gap-12 mb-16">
      <span class="title-lg flex-1">顾客管理</span>
      <span class="muted body-sm">共 {{ data.total }} 人</span>
    </div>
    <div class="filter-bar mb-12">
      <select class="input-outlined" v-model="q.role" @change="q.page=1;load()" style="width:120px">
        <option value="">全部身份</option><option value="staff">店员</option><option value="customer">顾客</option>
      </select>
      <input class="input-outlined" v-model.trim="q.keyword" placeholder="ID / 昵称 / 手机号" @keyup.enter="q.page=1;load()" style="width:240px" />
      <button class="btn btn-filled sm" @click="q.page=1;load()"><span class="icon">{{ IC.search }}</span>搜索</button>
    </div>
    <div class="card-outlined">
      <table class="data-table">
        <thead><tr><th>ID</th><th>顾客</th><th>手机</th><th>订单数</th><th>累计消费</th><th>注册时间</th><th>身份</th><th style="text-align:right">操作</th></tr></thead>
        <tbody>
          <tr v-for="u in data.list" :key="u.id">
            <td class="muted body-sm">{{ u.id }}</td>
            <td>
              <div class="flex items-center gap-8">
                <div class="user-avatar"><img v-if="u.avatar" :src="u.avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%" /><span v-else class="icon sz18">{{ IC.person }}</span></div>
                <span>{{ u.nickname || '微信用户' }}</span>
              </div>
            </td>
            <td class="muted">{{ u.phone || '—' }}</td>
            <td>{{ u.orders }}</td>
            <td class="tabular">¥{{ yuan(u.spent) }}</td>
            <td class="muted body-sm">{{ (u.created_at||'').slice(0,10) }}</td>
            <td><span class="tag-chip" :class="u.role==='staff'?'secondary':''">{{ u.role==='staff'?'店员':'顾客' }}</span></td>
            <td style="text-align:right"><button class="btn btn-outlined sm" @click="setRole(u)">{{ u.role==='staff'?'取消店员':'设为店员' }}</button></td>
          </tr>
        </tbody>
      </table>
      <div class="empty-state" v-if="!data.list.length"><span class="icon">{{ IC.group }}</span>暂无用户</div>
      <div class="pager" style="padding:12px 16px" v-if="data.total>20">
        <button class="btn btn-outlined sm" :disabled="q.page<=1" @click="q.page--;load()"><span class="icon">{{ IC.arrow_back }}</span></button>
        <span class="label-md">{{ q.page }} / {{ pages }}</span>
        <button class="btn btn-outlined sm" :disabled="q.page>=pages" @click="q.page++;load()"><span class="icon">{{ IC.arrow_forward }}</span></button>
      </div>
    </div>
  </div>`,
};

/* ==================== Settings ==================== */
const Settings = {
  setup() {
    const s = ref(null);
    const pwd = reactive({ oldPassword:'', newPassword:'' });
    async function load() { s.value = await api('/settings'); }
    async function save() { await api('/settings', { method:'PUT', body:s.value }); toast('已保存'); }
    async function changePwd() { await api('/password', { method:'POST', body:pwd }); pwd.oldPassword = pwd.newPassword = ''; toast('密码已修改'); }
    onMounted(load);
    return { s, save, pwd, changePwd, IC };
  },
  template: `
  <div v-if="s">
    <div class="flex items-center gap-12 mb-20">
      <span class="title-lg flex-1">系统设置</span>
      <button class="btn btn-filled" @click="save"><span class="icon">{{ IC.save }}</span>保存设置</button>
    </div>
    <div class="card-outlined card-padded">
      <div class="settings-section">
        <h4>门店信息</h4>
        <div class="form-grid">
          <div class="field"><label>店名</label><input class="input-outlined" v-model="s.shop_name" /></div>
          <div class="field"><label>英文名</label><input class="input-outlined" v-model="s.shop_name_en" /></div>
          <div class="field span2"><label>标语</label><input class="input-outlined" v-model="s.slogan" /></div>
          <div class="field span2"><label>公告（显示在小程序首页）</label><input class="input-outlined" v-model="s.notice" /></div>
          <div class="field"><label>地址</label><input class="input-outlined" v-model="s.address" /></div>
          <div class="field"><label>电话</label><input class="input-outlined" v-model="s.phone" /></div>
          <div class="field"><label>营业时间</label><input class="input-outlined" v-model="s.business_hours" placeholder="08:00-20:00" /></div>
          <div class="field">
            <label>营业状态</label>
            <select class="input-outlined" v-model="s.is_open"><option value="1">营业中（接受下单）</option><option value="0">休息（暂停接单）</option></select>
          </div>
        </div>
      </div>
      <div class="settings-section">
        <h4>订单设置</h4>
        <div class="form-grid">
          <div class="field"><label>取餐号前缀（每日从 001 重置）</label><input class="input-outlined" v-model="s.pickup_prefix" maxlength="2" placeholder="A" /></div>
          <div class="field"><label>未支付自动取消（分钟）</label><input class="input-outlined" v-model="s.order_timeout_min" type="number" /></div>
        </div>
      </div>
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
        <div class="form-grid">
          <div class="field"><label>原密码</label><input class="input-outlined" v-model="pwd.oldPassword" type="password" /></div>
          <div class="field"><label>新密码（至少 8 位）</label><input class="input-outlined" v-model="pwd.newPassword" type="password" /></div>
          <div><button class="btn btn-tonal" @click="changePwd"><span class="icon">{{ IC.lock }}</span>修改密码</button></div>
        </div>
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
    const page = ref(location.hash.slice(1) || 'dashboard');
    const pending = ref(0);
    watch(page, (p) => { location.hash = p; });
    async function poll() {
      if (!store.token) return;
      try { const d = await api('/orders?status=paid&size=1'); pending.value = d.total; } catch { /* ignore */ }
    }
    let tmr;
    onMounted(() => { poll(); tmr = setInterval(poll, 15000); });
    onUnmounted(() => clearInterval(tmr));
    watch(() => store.token, poll);
    return { store, page, NAV, pending, logout, IC };
  },
  template: `
  <Login v-if="!store.token" />
  <div v-else class="app-layout">
    <!-- nav drawer -->
    <nav class="nav-drawer">
      <div class="nav-header">
        <div class="nav-logo">
          <div class="nav-logo-icon"><span class="icon filled sz24">{{ IC.local_cafe }}</span></div>
          <div class="nav-logo-text"><h1>阿普拉斯咖啡</h1><p>APLUS CAFÉ</p></div>
        </div>
      </div>
      <div class="nav-label">功能导航</div>
      <div class="nav-items">
        <div class="nav-item" :class="{active: page===n.key}" v-for="n in NAV" :key="n.key" @click="page=n.key">
          <span class="icon">{{ IC[n.icon] }}</span>
          <span class="label">{{ n.label }}</span>
          <span class="badge" v-if="n.key==='orders' && pending">{{ pending }}</span>
        </div>
      </div>
      <div class="nav-footer">
        <div class="nav-footer-avatar"><span class="icon">{{ IC.account_circle }}</span></div>
        <span class="nav-footer-name">{{ store.username }}</span>
        <span class="icon-btn nav-footer-logout" @click="logout" title="退出登录"><span class="icon">{{ IC.logout }}</span></span>
      </div>
    </nav>

    <!-- main -->
    <div class="main">
      <div class="top-bar">
        <h2>{{ NAV.find(n=>n.key===page)?.label }}</h2>
        <span class="muted body-sm">{{ new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'}) }}</span>
      </div>
      <div class="page">
        <component :is="page" @go="page=$event" />
      </div>
    </div>
  </div>

  <!-- snackbar -->
  <transition name="snack">
    <div class="snackbar" :class="{error: store.toast?.type==='error'}" v-if="store.toast">
      <span class="icon">{{ store.toast.type==='error' ? IC.error : IC.check_circle }}</span>
      {{ store.toast.msg }}
    </div>
  </transition>`,
};

createApp(App).mount('#app');

