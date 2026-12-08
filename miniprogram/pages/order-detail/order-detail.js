const { request } = require('../../utils/api');
const { presentOrder, routeId, confirm } = require('../orders/order-view');
const { syncPage, getLanguage, t, errorText } = require('../../utils/locale');
const { markBroken } = require('../../utils/images');

const PICKUP_TIMES = [
  ['已下单', 'Order received', 'paidAt'], ['开始制作', 'Preparation started', 'makingAt'],
  ['可取餐', 'Ready for pickup', 'readyAt'], ['已取餐', 'Picked up', 'completedAt'],
];
const PICKUP_COPY = {
  paid: ['店员已收到订单', 'The staff have received your order.'],
  making: ['正在制作，请留意取餐状态', 'Your order is being prepared. Watch here for pickup.'],
  ready: ['请向店员出示取餐号', 'Show your pickup number to the staff.'],
  completed: ['店员已确认取餐', 'Pickup confirmed by the staff.'],
};

const COPY = {
  heading: ["订单详情", "Order details"],
  refresh: ["刷新订单", "Refresh order"],
  subscribe: ['微信提醒我取餐', 'Remind me on WeChat'],
  bindAgain: ['重试保存提醒', 'Retry saving reminder'],
  bound: ['已登记本单取餐提醒', 'Pickup reminder saved for this order.'],
  accepted: ['微信已受理本单取餐提醒', 'WeChat accepted the reminder request.'],
  declined: ['未开启微信提醒，可在此查看取餐状态', 'Reminder declined. Check pickup status here.'],
  unavailable: ['微信提醒暂不可用，可在此查看取餐状态', 'WeChat reminders are unavailable. Check pickup status here.'],
  unsaved: ['提醒登记未确认，可重试保存', 'Reminder registration is unconfirmed. Retry saving it.'],
  unknown: ['微信提醒结果未确认，请以本页取餐状态为准', 'Reminder status is unconfirmed. Check pickup status here.'],
  failed: ['本单微信提醒未发出，请以本页取餐状态为准', 'The reminder was not sent. Check pickup status here.'],
  back: ["返回订单", "Back to orders"],
  loading: ["正在加载订单", "Loading order…"],
  pickup: ["门店自取", "Store pickup"],
  pickupNo: ["取餐号", "Pickup number"],
  aheadPrefix: ["前面还有", "Orders ahead:"],
  aheadSuffix: ["单", ""],
  payBefore: ["请在", "Pay by"],
  paySuffix: ["前完成付款", ""],
  pay: ["去支付", "Pay now"],
  cancel: ["取消订单", "Cancel order"],
  items: ["商品明细", "Order items"],
  subtotal: ["小计", "Subtotal"],
  discount: ["优惠", "Discount"],
  paid: ["订单实付", "Amount paid"],
  total: ["订单金额", "Order total"],
  info: ["订单信息", "Order information"],
  orderNo: ["订单编号", "Order number"],
  created: ["下单时间", "Placed at"],
  cancelled: ["取消时间", "Cancelled at"],
  refunded: ["退款时间", "Refunded at"],
  remark: ["备注", "Note"],
};

Page({
  data: { order: null, loading: true, error: '', cancelling: false, subscribing: false, reminder: '', canSubscribe: false },
  onLoad(options) { this.id = routeId(options); },
  onShow() {
    syncPage(this, COPY, ["订单详情", "Order details"]);
    this.visible = true;
    this.refresh();
    this.timer = setInterval(() => {
      const order = this.data.order;
      if (this.visible && order && (order.activePickup || order.status === 'pending')) {
        this.refresh();
      }
    }, 8000);
  },
  onHide() {
    this.visible = false;
    clearInterval(this.timer);
  },
  onUnload() {
    this.onHide();
    this.unloaded = true;
  },
  async onPullDownRefresh() {
    try { await this.refresh(); } finally { wx.stopPullDownRefresh(); }
  },
  retry() { this.refresh(); },
  imageFailed(event) {
    markBroken(event.currentTarget.dataset.url);
    this.setData({ [`order.items[${event.currentTarget.dataset.index}].image`]: '' });
  },
  openOrders() { wx.switchTab({ url: '/pages/orders/orders' }); },
  openPayment() { wx.navigateTo({ url: `/pages/payment/payment?id=${this.id}` }); },

  showOrder(order) {
    const previous = this.rawOrder;
    this.rawOrder = order;
    if (previous && previous.status !== 'ready' && order.status === 'ready') this.announceReady(order);
    const offer = order.pickupNotification || { state: 'unavailable' };
    const waiting = ['paid', 'making'].includes(order.status);
    let reminder = '';
    let canSubscribe = false;
    if (waiting && offer.state === 'available') {
      canSubscribe = typeof wx.requestSubscribeMessage === 'function' && !this.boundHere;
      reminder = this.boundHere ? 'bound' : !canSubscribe ? 'unavailable' : this.localReminder || '';
    } else if (offer.state === 'sending' || offer.state === 'unknown') reminder = 'unknown';
    else if (offer.state === 'skipped' || offer.state === 'failed') reminder = 'failed';
    else if (['accepted', 'bound'].includes(offer.state)) reminder = offer.state;
    else if (waiting) reminder = 'unavailable';
    this.setData({
      reminder, canSubscribe,
      order: {
        ...presentOrder(order, getLanguage()),
        pickupCopy: PICKUP_COPY[order.status] ? t(...PICKUP_COPY[order.status]) : '',
        pickupTimes: PICKUP_TIMES.filter(([, , field]) => order[field]).map(([zh, en, field]) => ({ label: t(zh, en), time: order[field] })),
      },
      error: '',
    });
  },
  // The customer is likely watching this page at the counter; make the change hard to miss.
  announceReady(order) {
    if (!this.visible) return;
    if (wx.vibrateLong) wx.vibrateLong({ fail() {} });
    wx.showToast({ title: t(`${order.pickupNo} 可以取餐了`, `${order.pickupNo} is ready`), icon: 'none', duration: 2500 });
  },
  refresh() {
    if (!this.id) {
      this.setData({ loading: false, error: t('无法识别这个订单', 'Invalid order ID.') });
      return Promise.resolve();
    }
    if (!this.refreshJob && !this.data.cancelling) {
      this.refreshJob = this.fetchOrder().finally(() => { this.refreshJob = null; });
    }
    return this.refreshJob;
  },
  async fetchOrder() {
    try {
      const order = await request(`/orders/${this.id}`);
      if (!this.unloaded && !this.data.cancelling) this.showOrder(order);
    } catch (error) {
      if (!this.unloaded && !this.data.cancelling) this.setData({ error: errorText(error, t('订单加载失败，请重试', 'Cannot load this order. Please try again.')) });
    } finally {
      if (!this.unloaded) this.setData({ loading: false });
    }
  },
  async subscribePickup() {
    const offer = this.data.order && this.data.order.pickupNotification;
    if (!offer || offer.state !== 'available' || !this.data.canSubscribe || this.data.subscribing) return;
    this.setData({ subscribing: true });
    try {
      // Keep the native prompt in the tap handler, before any network request.
      if (this.acceptedTemplate !== offer.templateId) {
        const result = await new Promise((success, fail) => wx.requestSubscribeMessage({ tmplIds: [offer.templateId], success, fail }));
        if (result[offer.templateId] !== 'accept') {
          this.localReminder = result[offer.templateId] === 'reject' ? 'declined' : 'unavailable';
          return;
        }
        this.acceptedTemplate = offer.templateId;
      }
      await request(`/orders/${this.id}/pickup-subscription`, {
        method: 'POST', data: { templateId: offer.templateId, decision: 'accept' },
      });
      this.boundHere = true;
    } catch {
      this.localReminder = this.acceptedTemplate === offer.templateId ? 'unsaved' : 'unavailable';
    } finally {
      if (!this.unloaded) {
        this.setData({ subscribing: false });
        this.showOrder(this.rawOrder);
        this.refresh();
      }
    }
  },
  async cancelOrder() {
    if (this.data.cancelling || !this.data.order || this.data.order.status !== 'pending') return;
    this.setData({ cancelling: true });
    try {
      if (!await confirm(t('取消订单？', 'Cancel this order?'), t('取消后请勿继续付款。如果已经付款，请联系店员核对。', 'Do not pay after cancelling. If you have already paid, contact the staff.'), t('取消订单', 'Cancel'), t('返回', 'Back'))) return;
      await this.refreshJob;
      const order = await request(`/orders/${this.id}/cancel`, { method: 'POST' });
      if (!this.unloaded) this.showOrder(order);
    } catch (error) {
      if (!this.unloaded) this.setData({ error: errorText(error, t('未能取消订单，请刷新查看状态', 'Cannot cancel this order. Refresh to check its status.')) });
    } finally {
      if (!this.unloaded) this.setData({ cancelling: false });
    }
  },
});
