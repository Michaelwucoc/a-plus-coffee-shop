const { request } = require('../../utils/api');
const { presentOrder, routeId, confirm } = require('../orders/order-view');
const { syncPage, getLanguage, t, field, errorText } = require('../../utils/locale');

const CHECK_INTERVAL = 5000;
const MAX_BASE64_LENGTH = 256 * 1024;
const PNG_PREFIX = 'data:image/png;base64,';
const PAID_STATES = ['paid', 'making', 'ready', 'completed'];
let fileSequence = 0;

function writePaymentQR(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(PNG_PREFIX)) return Promise.reject(new Error('付款码格式不正确'));
  const data = dataUrl.slice(PNG_PREFIX.length);
  if (!data || data.length > MAX_BASE64_LENGTH || data.length % 4 || !/^iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(data)) {
    return Promise.reject(new Error('付款码格式不正确'));
  }
  return new Promise((resolve, reject) => {
    const path = `${wx.env.USER_DATA_PATH}/aplus-payment-${Date.now()}-${++fileSequence}.png`;
    wx.getFileSystemManager().writeFile({
      filePath: path, data, encoding: 'base64', success: () => resolve(path),
      fail: () => reject(new Error('无法打开付款码图片')),
    });
  });
}

function removePaymentQR(path) {
  if (path) wx.getFileSystemManager().unlink({ filePath: path, fail: () => {} });
}

function copyableLink(value) {
  return typeof value === 'string' && /^https?:\/\/[^\s]+$/i.test(value) ? value : '';
}

const COPY = {
  heading: ["订单支付", "Payment"],
  loading: ["正在加载付款信息", "Loading payment details…"],
  retry: ["重试", "Retry"],
  order: ["查看订单", "View order"],
  paid: ["支付已确认", "Payment confirmed"],
  pickup: ["取餐号", "Pickup number"],
  cancelled: ["如果已经付款，请刷新订单状态。仍显示已取消时，请联系店员。", "If you have paid, refresh the order. If it still shows as cancelled, contact the staff."],
  refresh: ["刷新订单", "Refresh order"],
  total: ["应付金额", "Amount due"],
  payBy: ["请在", "Pay by"],
  paySuffix: ["前付款", ""],
  methods: ["支付方式", "Payment method"],
  reopen: ["重试打开收银台", "Try payment again"],
  prepare: ["准备模拟支付", "Start test payment"],
  open: ["打开收银台", "Continue to payment"],
  unavailable: ["暂时没有可用的支付方式，请联系店员。", "No payment methods are available. Contact the staff."],
  reload: ["重新加载支付方式", "Reload methods"],
  qr: ["付款码", "Payment QR code"],
  qrLabel: ["订单付款二维码", "Order payment QR code"],
  loadingQr: ["正在加载付款码", "Loading QR code…"],
  qrHelp: ["可用另一台设备扫码。同一台手机可先保存付款码，再到支付应用尝试从相册识别，或复制链接后在浏览器打开。能否继续取决于支付应用。", "Scan with another device. On this phone, save the code and scan it from your payment app\'s album, or copy the link and open it in a browser. Support depends on the payment app."],
  save: ["保存付款码", "Save QR code"],
  copy: ["复制付款链接", "Copy payment link"],
  reloadQr: ["重新加载付款码", "Reload QR code"],
  mock: ["模拟支付", "Test payment"],
  mockHelp: ["仅供测试，不会扣款。", "For testing only. You won\'t be charged."],
  confirmMock: ["确认模拟支付", "Confirm test payment"],
  waiting: ["等待支付确认", "Awaiting payment confirmation"],
  waitingHelp: ["付款后回到这里查看结果。页面打开时会自动查询。", "Return here after paying. We\'ll check automatically while the page is open."],
  check: ["查询支付结果", "Check payment status"],
};

Page({
  data: {
    order: null, loading: true, error: '', methods: [], type: '', busy: false, checking: false,
    mode: '', qrPath: '', canCopy: false, paid: false, paymentError: '', qrError: '', saveError: '', checkError: '',
  },

  onLoad(options) { this.id = routeId(options); },
  onShow() {
    syncPage(this, COPY, ["订单支付", "Payment"]);
    this.visible = true;
    if (!this.data.order || this.data.order.status === 'cancelled' || this.data.error) this.load();
    else if (this.isPending()) this.check();
    else this.load();
  },
  onHide() {
    this.visible = false;
    clearTimeout(this.timer);
  },
  onUnload() {
    this.onHide();
    this.unloaded = true;
    removePaymentQR(this.data.qrPath);
  },
  openOrder() {
    if (this.id) wx.redirectTo({ url: `/pages/order-detail/order-detail?id=${this.id}` });
    else wx.switchTab({ url: '/pages/orders/orders' });
  },
  async load() {
    if (!this.id) {
      this.setData({ loading: false, error: t('无法识别这个订单', 'Invalid order ID.') });
      return;
    }
    if (this.loadingOrder) return;
    this.loadingOrder = true;
    this.setData({ loading: true, error: '' });
    try {
      let order = await request(`/orders/${this.id}`);
      if (order.status === 'cancelled' && order.payType && order.payType !== 'mock') {
        const result = await request(`/orders/${this.id}/pay-status`);
        if (result.paid) order = await request(`/orders/${this.id}`);
      }
      if (this.unloaded) return;
      this.showOrder(order);
      if (order.status !== 'pending') return;
      const shop = await request('/shop', { auth: false });
      if (this.unloaded) return;
      const methods = (shop.payTypes || []).filter((method) => method.type && (method.type !== 'mock' || shop.mockPay === true))
        .map((method) => ({ ...method, name: field(method, 'name') || method.type }));
      const current = methods.find((method) => method.type === order.payType) || methods[0];
      this.setData({ methods, type: current ? current.type : '' });
    } catch (error) {
      if (!this.unloaded) this.setData({ error: errorText(error, t('无法加载付款信息，请重试', 'Cannot load payment details. Please try again.')) });
    } finally {
      this.loadingOrder = false;
      if (!this.unloaded) {
        this.setData({ loading: false });
        if (this.visible) this.check();
      }
    }
  },
  showOrder(order) {
    if (order.status !== 'pending') this.clearPayment();
    this.setData({ order: presentOrder(order, getLanguage()), paid: PAID_STATES.includes(order.status) });
  },
  clearPayment() {
    removePaymentQR(this.data.qrPath);
    this.payUrl = '';
    this.setData({ mode: '', qrPath: '', canCopy: false, paymentError: '', qrError: '', saveError: '' });
  },
  selectMethod(event) {
    const type = event.currentTarget.dataset.type;
    if (this.data.busy || type === this.data.type || !this.data.methods.some((method) => method.type === type)) return;
    this.clearPayment();
    this.setData({ type });
  },
  isPending() { return this.data.order && this.data.order.status === 'pending'; },
  scheduleCheck() {
    clearTimeout(this.timer);
    if (this.visible && this.isPending()) this.timer = setTimeout(() => this.check(), CHECK_INTERVAL);
  },
  check() {
    if (this.checkJob) return this.checkJob;
    if (!this.isPending() || this.data.busy || this.loadingOrder || this.unloaded) return Promise.resolve();
    clearTimeout(this.timer);
    this.checkJob = this.fetchPaymentStatus().finally(() => {
      this.checkJob = null;
      if (!this.unloaded) {
        this.setData({ checking: false });
        this.scheduleCheck();
      }
    });
    return this.checkJob;
  },
  async fetchPaymentStatus() {
    this.setData({ checking: true });
    try {
      const result = await request(`/orders/${this.id}/pay-status`);
      if (this.unloaded) return;
      if (result.status !== 'pending') {
        const order = await request(`/orders/${this.id}`);
        if (this.unloaded) return;
        this.showOrder(order);
      }
      this.setData({ checkError: '' });
    } catch (error) {
      if (!this.unloaded) this.setData({ checkError: errorText(error, t('暂时无法查询支付结果，请重试', 'Cannot check payment status. Please try again.')) });
    }
  },
  async createPayment() {
    const { type, busy, methods } = this.data;
    if (busy || !this.isPending() || !methods.some((method) => method.type === type)) return;
    this.clearPayment();
    this.setData({ busy: true });
    try {
      await this.checkJob;
      if (!this.isPending() || this.unloaded) return;
      const payment = await request(`/orders/${this.id}/pay`, { method: 'POST', data: { type } });
      if (this.unloaded) return;
      if (type === 'mock' && payment.mode === 'mock') {
        this.setData({ mode: 'mock' });
        return;
      }
      if (payment.mode !== 'qrcode' || type === 'mock') throw new Error('暂时无法打开收银台');
      this.payUrl = copyableLink(payment.payUrl);
      this.setData({ mode: 'qrcode', canCopy: Boolean(this.payUrl) });
      try {
        const path = await writePaymentQR(payment.qrImage);
        if (this.unloaded) {
          removePaymentQR(path);
          return;
        }
        removePaymentQR(this.data.qrPath);
        this.setData({ qrPath: path });
      } catch (error) {
        if (!this.unloaded) this.setData({ qrError: `${errorText(error, t('无法显示付款码', 'Cannot display the QR code'))}${t('，请重试或复制付款链接', '. Try again or copy the payment link.')}` });
      }
    } catch (error) {
      if (!this.unloaded) this.setData({ paymentError: errorText(error, t('无法打开收银台，请重试', 'Cannot open payment. Please try again.')) });
    } finally {
      if (!this.unloaded) {
        this.setData({ busy: false });
        if (this.visible) this.check();
      }
    }
  },
  async mockPay() {
    if (this.data.busy || this.data.type !== 'mock' || this.data.mode !== 'mock' || !this.isPending()) return;
    if (!this.data.methods.some((method) => method.type === 'mock')) return;
    this.setData({ busy: true, paymentError: '' });
    try {
      if (!await confirm(t('确认模拟支付？', 'Confirm test payment?'), t('此方式仅供测试，不会扣款。', 'For testing only. You won\'t be charged.'), t('模拟支付', 'Pay'), t('取消', 'Cancel'))) return;
      await this.checkJob;
      if (!this.isPending() || this.unloaded) return;
      await request(`/orders/${this.id}/mock-pay`, { method: 'POST' });
    } catch (error) {
      if (!this.unloaded) this.setData({ paymentError: errorText(error, t('模拟支付失败，请重试', 'Test payment failed. Please try again.')) });
    } finally {
      if (!this.unloaded) {
        this.setData({ busy: false });
        if (this.visible) this.check();
      }
    }
  },
  qrFailed() { this.setData({ qrError: t('无法显示付款码，请重试或复制付款链接', 'Cannot display the QR code. Try again or copy the payment link.') }); },
  saveCode() {
    if (!this.data.qrPath || this.data.qrError) return;
    this.setData({ saveError: '' });
    wx.saveImageToPhotosAlbum({
      filePath: this.data.qrPath,
      success: () => wx.showToast({ title: t('已保存付款码', 'QR code saved'), icon: 'success' }),
      fail: (error) => {
        if (this.unloaded) return;
        const denied = /auth|permission|denied/i.test(error.errMsg || '');
        this.setData({ saveError: denied ? t('请在微信小程序设置中允许访问相册，再试一次。', 'Allow photo album access in WeChat mini program settings and try again.') : t('保存失败，请重试或复制付款链接。', 'Cannot save the code. Try again or copy the payment link.') });
      },
    });
  },
  copyLink() {
    if (!this.payUrl) return;
    this.setData({ saveError: '' });
    wx.setClipboardData({
      data: this.payUrl,
      fail: () => { if (!this.unloaded) this.setData({ saveError: t('复制失败，请重试。', 'Cannot copy the link. Please try again.') }); },
    });
  },
});
