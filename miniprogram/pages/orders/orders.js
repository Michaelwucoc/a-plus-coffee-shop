const { request } = require('../../utils/api');
const { presentOrder } = require('./order-view');
const { syncPage, getLanguage, t, errorText } = require('../../utils/locale');

const SIZE = 20;
const TABS = [
  { key: 'all', label: '全部', en: 'All' },
  { key: 'active', label: '进行中', en: 'Active' },
  { key: 'done', label: '已结束', en: 'Finished' },
];
const EMPTY = { all: ['还没有订单', 'No orders yet'], active: ['没有进行中的订单', 'No active orders'], done: ['没有已结束的订单', 'No finished orders'] };

const COPY = {
  heading: ["我的订单", "My orders"],
  retry: ["重试", "Retry"],
  loading: ["正在加载订单", "Loading orders…"],
  menu: ["查看菜单", "View menu"],
  pickup: ["取餐号", "Pickup number"],
  items: ["件", "items"],
  more: ["加载更多", "Load more"],
  pay: ["去支付", "Pay now"],
  payBy: ["请在", "Pay by"],
  paySuffix: ["前付款", ""],
};

Page({
  data: { tabs: TABS, tab: 'all', empty: EMPTY.all[0], list: [], loading: true, more: false, error: '' },

  onShow() {
    syncPage(this, COPY, ["我的订单", "My orders"], true);
    this.setData({
      tabs: TABS.map(({ key, label, en }) => ({ key, label: t(label, en) })),
      empty: t(...EMPTY[this.data.tab]),
    });
    this.visible = true;
    this.load('refresh');
    this.timer = setInterval(() => {
      if (this.visible && this.data.tab !== 'done' && this.failedAction !== 'more') this.load('poll');
    }, 12000);
  },
  onHide() {
    this.visible = false;
    clearInterval(this.timer);
  },
  onUnload() {
    this.onHide();
    this.unloaded = true;
    this.job = null;
  },
  async onPullDownRefresh() {
    try { await this.load('refresh'); } finally { wx.stopPullDownRefresh(); }
  },
  onReachBottom() {
    if (this.data.more && !this.data.error) this.load('more');
  },
  chooseTab(event) {
    const tab = event.currentTarget.dataset.tab;
    if (tab === this.data.tab) return;
    this.page = 0;
    this.failedAction = '';
    this.setData({ tab, empty: t(...EMPTY[tab]), list: [], more: false });
    this.load('refresh', true);
  },
  retry() { this.load(this.failedAction || 'refresh', true); },
  loadMore() { this.load('more'); },
  openMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  openPayment(event) {
    const id = Number(event.currentTarget.dataset.id);
    if (id > 0) wx.navigateTo({ url: `/pages/payment/payment?id=${id}` });
  },

  load(action, force = false) {
    if (this.unloaded) return Promise.resolve();
    if (this.job && !force) {
      if (action === 'refresh' && this.job.action !== 'refresh') return this.job.promise.then(() => this.load('refresh'));
      return this.job.promise;
    }
    const job = { action };
    this.job = job;
    job.promise = this.fetchOrders(job);
    return job.promise;
  },

  async fetchOrders(job) {
    const { action } = job;
    const tab = this.data.tab;
    const page = this.page || 0;
    const count = action === 'more' ? page + 1 : Math.max(1, page);
    const first = action === 'more' ? count : 1;
    if (action !== 'poll') this.setData({ loading: true, error: '' });
    try {
      const rows = action === 'more' ? [...this.data.list] : [];
      let more = false;
      let last = first;
      const seen = new Set(rows.map((row) => row.id));
      for (let p = first; p <= count; p += 1) {
        const batch = await request('/orders', { data: { tab, page: p, size: SIZE } });
        if (this.job !== job) return;
        for (const order of batch) {
          if (seen.has(order.id)) continue;
          seen.add(order.id);
          rows.push(presentOrder(order, getLanguage()));
        }
        last = p;
        more = batch.length === SIZE;
        if (!more) break;
      }
      this.page = last;
      this.failedAction = '';
      this.setData({ list: rows, more, error: '' });
    } catch (error) {
      if (this.job !== job) return;
      this.failedAction = action === 'poll' ? 'refresh' : action;
      this.setData({ error: errorText(error, t('订单加载失败，请重试', 'Cannot load orders. Please try again.')) });
    } finally {
      if (this.job === job) {
        this.job = null;
        this.setData({ loading: false });
      }
    }
  },
});
