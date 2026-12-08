const { request } = require('../../utils/api');
const { presentOrder, confirm } = require('../orders/order-view');

const { syncPage, getLanguage, t, errorText } = require('../../utils/locale');
const COPY = require('./staff-copy');
const tabs = () => ['todo', 'ready', 'done'].map(key => ({ key, label: t(...COPY[key]) }));
const empty = key => t(...COPY[{ todo: 'emptyTodo', ready: 'emptyReady', done: 'emptyDone' }[key]]);
function nextStep(status) {
  const step = { paid: ['making', 'make', 'makingFeedback'], making: ['ready', 'mark', 'readyFeedback'], ready: ['completed', 'collect', 'doneFeedback'] }[status];
  return step ? { to: step[0], label: t(...COPY[step[1]]), feedback: t(...COPY[step[2]]) } : null;
}
function pickupDecision(number) {
  return { title: t('确认已取餐？', 'Confirm pickup?'), content: t(`将 ${number} 标记为已取餐。`, `Mark ${number} as collected?`), label: t('确认', 'OK') };
}

Page({
  data: {
    tab: 'todo', tabs: [], empty: '', list: [], hasUnlisted: false, allowed: false,
    denied: false, loading: true, error: '', isOpen: null, scheduled: false, shopError: '',
    pickupNo: '', action: null, actionError: '', feedback: '',
  },
  onShow() {
    syncPage(this, COPY, COPY.heading);
    this.setData({ tabs: tabs(), empty: empty(this.data.tab) });
    this.visible = true;
    this.authorize();
    this.timer = setInterval(() => {
      if (this.visible && this.data.allowed && !this.data.action) {
        this.loadOrders();
        if (!this.shopJob) this.loadShop();
      }
    }, 10000);
  },
  onHide() {
    this.visible = false;
    clearInterval(this.timer);
  },
  onUnload() {
    this.onHide();
    this.unloaded = true;
    this.ordersJob = null;
    this.shopJob = null;
  },
  async onPullDownRefresh() {
    try { await this.authorize(); } finally { wx.stopPullDownRefresh(); }
  },
  deny() {
    this.ordersJob = null;
    this.shopJob = null;
    this.setData({ denied: true, allowed: false, loading: false, list: [], isOpen: null, tabs: tabs(), pickupNo: '', error: '', actionError: '', feedback: '' });
  },
  async authorize() {
    if (this.authJob || this.data.action) return this.authJob;
    this.authJob = this.checkRole().finally(() => { this.authJob = null; });
    return this.authJob;
  },
  async checkRole() {
    this.ordersJob = null;
    this.shopJob = null;
    this.setData({ allowed: false, denied: false, loading: true, error: '' });
    try {
      const profile = await request('/me');
      if (this.unloaded) return;
      if (profile.role !== 'staff') {
        this.deny();
        return;
      }
      this.setData({ allowed: true });
      await Promise.all([this.loadOrders(true), this.loadShop()]);
    } catch (error) {
      if (!this.unloaded) this.setData({ error: errorText(error, t('无法确认店员权限，请重试', 'Cannot confirm staff access. Please try again.')) });
    } finally {
      if (!this.unloaded) this.setData({ loading: false });
    }
  },
  chooseTab(event) {
    const tab = event.currentTarget.dataset.tab;
    if (tab === this.data.tab || this.data.action || !this.data.allowed) return;
    this.setData({ tab, empty: empty(tab), list: [], hasUnlisted: false, actionError: '', feedback: '' });
    this.loadOrders(true);
  },
  async loadOrders(force = false) {
    if (!this.data.allowed || this.unloaded || (this.ordersJob && !force)) return;
    const job = {};
    this.ordersJob = job;
    const tab = this.data.tab;
    if (force) this.setData({ loading: true, error: '' });
    try {
      const result = await request('/staff/orders', { data: { tab } });
      if (this.ordersJob !== job) return;
      const counts = tabs().map((item) => ({ ...item, count: result.counts[item.key] || 0 }));
      const list = result.list.map((order) => ({ ...presentOrder(order, getLanguage()), next: nextStep(order.status) }));
      this.alertNewOrders(result.counts.todo || 0);
      this.setData({ tabs: counts, list, hasUnlisted: result.counts[tab] > list.length, error: '' });
    } catch (error) {
      if (this.ordersJob !== job) return;
      if (error.status === 403) this.deny();
      else this.setData({ error: errorText(error, t('订单加载失败，请重试', 'Cannot load orders. Please try again.')) });
    } finally {
      if (this.ordersJob === job) {
        this.ordersJob = null;
        if (force) this.setData({ loading: false });
      }
    }
  },
  retryOrders() { return this.loadOrders(true); },
  // Polling runs while the phone sits on the counter; buzz when the to-make queue grows.
  alertNewOrders(todo) {
    const grew = this.lastTodo !== undefined && todo > this.lastTodo;
    this.lastTodo = todo;
    if (!grew || !this.visible) return;
    if (wx.vibrateLong) wx.vibrateLong({ fail() {} });
    wx.showToast({ title: t('有新订单', 'New order'), icon: 'none' });
  },
  async loadShop() {
    if (!this.data.allowed || this.unloaded) return;
    const job = {};
    this.shopJob = job;
    this.setData({ shopError: '' });
    try {
      const shop = await request('/shop', { auth: false });
      if (this.shopJob === job) this.setData({ isOpen: Boolean(shop.isOpen), scheduled: Boolean(shop.schedule && shop.schedule.mode === 'auto') });
    } catch (error) {
      if (this.shopJob === job) this.setData({ isOpen: null, shopError: errorText(error, t('无法获取接单状态', 'Cannot load store status.')) });
    } finally {
      if (this.shopJob === job) this.shopJob = null;
    }
  },
  openMe() { wx.switchTab({ url: '/pages/me/me' }); },
  changePickup(event) { this.setData({ pickupNo: event.detail.value, actionError: '', feedback: '' }); },
  advance(event) {
    const id = Number(event.currentTarget.dataset.id);
    const order = this.data.list.find((item) => item.id === id);
    if (!order || !order.next) return;
    const { to, feedback } = order.next;
    const decision = to === 'completed' ? pickupDecision(order.pickupNo) : null;
    return this.apply(id, `/staff/orders/${id}/advance`, { to }, decision, () => ({ feedback: `${order.pickupNo} ${feedback}` }));
  },
  verify() {
    if (!this.data.allowed || this.data.action) return;
    const pickupNo = this.data.pickupNo.trim().toUpperCase();
    if (!pickupNo) {
      this.setData({ actionError: t('请输入取餐号', 'Enter a pickup number') });
      return;
    }
    const decision = pickupDecision(pickupNo);
    return this.apply('verify', '/staff/verify', { pickupNo }, decision, (order) => ({ pickupNo: '', feedback: `${order.pickupNo} ${t(...COPY.doneFeedback)}` }));
  },
  toggleOpen() {
    if (this.data.isOpen === null) return;
    const isOpen = this.data.isOpen;
    const label = isOpen ? t(...COPY.pause) : t(...COPY.resume);
    const content = this.data.scheduled
      ? t('操作后将切换为手动模式。如需恢复排班，请在管理后台设置。', 'This overrides scheduled hours until automatic hours are restored in admin.')
      : (isOpen ? t('暂停后，顾客暂时不能创建新订单。', 'Customers will be unable to place new orders.') : t('开始后，顾客可以在小程序下单。', 'Customers will be able to place new orders.'));
    return this.apply('shop', '/staff/toggle-open', { mode: isOpen ? 'paused' : 'open' }, { title: label, content, label: t('确认', 'OK') }, (shop) => ({
      isOpen: shop.isOpen,
      scheduled: Boolean(shop.schedule && shop.schedule.mode === 'auto'),
      feedback: shop.isOpen ? t(...COPY.open) : t(...COPY.paused),
    }));
  },
  async apply(action, path, data, decision, presentResult) {
    if (!this.data.allowed || this.data.action || this.unloaded) return;
    this.setData({ action, actionError: '', feedback: '' });
    try {
      if (decision && !await confirm(decision.title, decision.content, decision.label, t('取消', 'Cancel'))) return;
      if (this.unloaded || !this.data.allowed) return;
      if (action === 'shop') this.shopJob = null;
      const result = await request(path, { method: 'POST', data });
      if (this.unloaded || !this.data.allowed) return;
      this.setData(presentResult(result));
      if (action !== 'shop') await this.loadOrders(true);
    } catch (error) {
      if (this.unloaded) return;
      if (error.status === 403) this.deny();
      else if (this.data.allowed) {
        this.setData({ actionError: errorText(error, t('操作未完成，请刷新状态后重试', 'Action unsuccessful. Refresh and try again.')) });
        if (action === 'shop') await this.loadShop();
        else await this.loadOrders(true);
      }
    } finally {
      if (!this.unloaded) this.setData({ action: null });
    }
  },
});
