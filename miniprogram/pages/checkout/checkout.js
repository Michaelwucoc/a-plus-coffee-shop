const { request, money } = require('../../utils/api');
const { loadCart, saveCart, cartPayload, removeOrderedItems } = require('../../utils/cart');
const { syncPage, localizedShop, t, field, errorText } = require('../../utils/locale');
const { productImage, markBroken } = require('../../utils/images');

function quoteView(quote) {
  return {
    ...quote,
    subtotalText: money(quote.subtotal),
    discountText: money(quote.discount),
    totalText: money(quote.total),
    coupons: quote.coupons.map((coupon) => ({
      ...coupon,
      name: field(coupon, 'name'),
      detail: coupon.usable
        ? t(`本单减 ¥${money(coupon.discount)}`, `Save ¥${money(coupon.discount)}`)
        : t(`满 ¥${money(coupon.minAmount)} 可用`, `Minimum spend ¥${money(coupon.minAmount)}`),
    })),
  };
}

function cartView(cart, quote) {
  return cart.map((item, index) => {
    const line = quote && quote.lines[index];
    const unit = line ? line.unitPrice : item.unitPrice;
    return {
      ...item,
      name: field(line ? { ...line, nameEn: line.nameEn || (line.name === item.name && item.nameEn) } : item, 'name'),
      spec: field(line ? { ...line, specEn: line.specEn || (line.spec === item.spec && item.specEn) } : item, 'spec'),
      amount: money(unit * item.qty),
      // Prefer the photo the server priced against; it matches what the menu shows now.
      image: productImage(line ? line.image : item.image),
    };
  });
}

const PENDING_KEY = 'aplus.checkout.pending.v1';

function requestId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function preview(cart, userCouponId) {
  const data = { cart: cartPayload(cart) };
  if (userCouponId !== undefined) data.userCouponId = userCouponId;
  return request('/checkout/preview', { method: 'POST', data });
}

const COPY = {
  heading: ["确认订单", "Checkout"],
  pickup: ["到店自取", "Store pickup"],
  created: ["订单已创建", "Order created"],
  pay: ["去支付", "Pay now"],
  order: ["查看订单", "View order"],
  previous: ["请确认上次提交结果", "Check your last submission"],
  retry: ["重试提交", "Retry submission"],
  empty: ["购物车是空的", "Your cart is empty"],
  browse: ["浏览菜单", "Browse menu"],
  unavailable: ["营业状态暂不可用", "Store status unavailable"],
  hours: ["营业时间", "Hours"],
  refresh: ["刷新营业状态", "Refresh store status"],
  review: ["请核对订单", "Review your order"],
  checkoutError: ["暂时无法结算", "Checkout unavailable"],
  recheck: ["重新核对", "Check again"],
  items: ["商品明细", "Order items"],
  checking: ["正在核对价格…", "Checking prices…"],
  cartPrice: ["购物车价格", "Cart prices"],
  decrease: ["减少", "Decrease"],
  increase: ["增加", "Increase"],
  qty: ["数量", "quantity"],
  remove: ["移除", "Remove"],
  coupons: ["优惠券", "Coupons"],
  noCoupon: ["不使用优惠券", "Don\'t use a coupon"],
  noCoupons: ["暂无可用优惠券", "No coupons available"],
  note: ["订单备注", "Order note"],
  optional: ["选填", "Optional"],
  addNote: ["添加备注", "Add a note"],
  subtotal: ["商品小计", "Subtotal"],
  discount: ["优惠", "Discount"],
  nonzero: ["订单需保留应付金额，请更换或取消优惠券。", "The total must be greater than zero. Change or remove the coupon."],
  due: ["应付", "Total due"],
  submitting: ["正在提交", "Submitting…"],
  submit: ["提交订单", "Place order"],
};

Page({
  data: {
    items: [], quote: null, shop: null, shopError: '', error: '', notice: '',
    remark: '', loading: true, submitting: false, orderId: null, uncertain: false,
  },

  onShow() {
    syncPage(this, COPY, ["确认订单", "Checkout"]);
    if (this.data.orderId || this.data.submitting) return;
    const pending = wx.getStorageSync(PENDING_KEY);
    if (pending && pending.data && pending.data.requestId && Array.isArray(pending.cart)) {
      this.setData({ items: cartView(loadCart()), loading: false, quote: null, uncertain: true,
        error: t('上次提交结果尚未确认。可安全重试同一次提交。', 'Your last submission is unconfirmed. It is safe to retry the same submission.') });
    } else {
      this.refresh();
    }
  },

  onPullDownRefresh() { this.refresh().finally(() => wx.stopPullDownRefresh()); },

  async refresh({ keepQuote = false } = {}) {
    if (this.data.submitting || this.data.orderId || this.data.uncertain) return;
    const version = (this.refreshVersion || 0) + 1;
    this.refreshVersion = version;
    const cart = loadCart();
    const state = { loading: Boolean(cart.length), error: '', shopError: '', notice: '' };
    if (!keepQuote || !cart.length) Object.assign(state, { items: cartView(cart), quote: null });
    this.setData(state);
    if (!cart.length) return;
    const selected = this.couponIntent;
    const shopRequest = request('/shop', { auth: false }).then(localizedShop);
    const quoteRequest = preview(cart, selected);
    await Promise.all([
      shopRequest.then((shop) => {
        if (version === this.refreshVersion) this.setData({ shop });
      }, (error) => {
        if (version === this.refreshVersion) this.setData({ shop: null, shopError: errorText(error) });
      }),
      quoteRequest.then((quote) => {
        if (version !== this.refreshVersion) return;
        const notice = selected > 0 && quote.couponId !== selected ? t('这张优惠券不适用于当前订单，请重新选择。', 'This coupon cannot be used on this order. Choose another.') : '';
        if (notice) this.couponIntent = 0;
        this.applyQuote(cart, quote, notice);
      }, (error) => {
        if (version === this.refreshVersion) this.setData({ quote: null, error: errorText(error) });
      }),
    ]);
    if (version === this.refreshVersion) this.setData({ loading: false });
  },

  applyQuote(cart, quote, notice = '') {
    this.setData({ quote: quoteView(quote), items: cartView(cart, quote), notice });
  },

  setQuantity(event) {
    if (this.data.submitting || this.data.uncertain) return;
    const { index, delta } = event.currentTarget.dataset;
    const displayed = this.data.items[index];
    if (!displayed) return;
    const cart = loadCart();
    const target = cart.find((line) => line.key === displayed.key);
    if (!target) return this.refresh();
    const qty = delta === 0 ? 0 : target.qty + delta;
    if (qty < 0 || qty > 99) return;
    saveCart(cart.map((line) => line.key === target.key ? { ...line, qty } : line).filter((line) => line.qty > 0));
    this.refresh();
  },

  chooseCoupon(event) {
    if (this.data.loading || this.data.submitting || this.data.uncertain) return;
    this.couponIntent = Number(event.detail.value);
    this.refresh({ keepQuote: true });
  },

  imageFailed(event) {
    const { url } = event.currentTarget.dataset;
    markBroken(url);
    const patch = {};
    this.data.items.forEach((item, index) => { if (item.image === url) patch[`items[${index}].image`] = ''; });
    this.setData(patch);
  },

  updateRemark(event) { this.setData({ remark: event.detail.value }); },

  async submit() {
    const shown = this.data.quote;
    if (this.data.loading || this.data.submitting || this.data.orderId || this.data.uncertain || !shown || !this.data.shop || !this.data.shop.isOpen || shown.total <= 0) return;
    const cart = loadCart();
    const userCouponId = shown.couponId;
    this.setData({ submitting: true, error: '', notice: '' });
    let pending;
    try {
      const shop = localizedShop(await request('/shop', { auth: false }));
      this.setData({ shop, shopError: '' });
      if (!shop.isOpen) return;
      const latest = await preview(cart, userCouponId);
      if (latest.quoteId !== shown.quoteId) {
        this.couponIntent = latest.couponId;
        this.applyQuote(cart, latest, t('价格、商品或优惠已更新，请确认后再提交。', 'Items, prices or discounts changed. Review the order before submitting.'));
        return;
      }
      const data = { cart: cartPayload(cart), userCouponId, remark: this.data.remark.trim(), requestId: requestId(), quoteId: latest.quoteId };
      wx.setStorageSync(PENDING_KEY, { data, cart });
      pending = { data, cart };
      await this.finishSubmission(pending);
    } catch (error) {
      this.handleSubmissionError(error, Boolean(pending));
    } finally {
      this.setData({ submitting: false });
    }
  },

  async retrySubmission() {
    if (this.data.submitting) return;
    const pending = wx.getStorageSync(PENDING_KEY);
    if (!pending || !pending.data || !pending.data.requestId || !Array.isArray(pending.cart)) {
      this.setData({ uncertain: false });
      this.refresh();
      return;
    }
    this.setData({ submitting: true });
    try {
      await this.finishSubmission(pending);
    } catch (error) {
      this.handleSubmissionError(error, true);
    } finally {
      this.setData({ submitting: false });
    }
  },

  async finishSubmission(pending) {
    const order = await request('/orders', { method: 'POST', data: pending.data });
    wx.removeStorageSync(PENDING_KEY);
    this.setData({ orderId: order.id, orderPending: order.status === 'pending', quote: null, uncertain: false, error: '' });
    if (order.status !== 'cancelled') {
      try {
        removeOrderedItems(pending.cart);
      } catch {
        this.setData({ notice: t('订单已创建，购物车未能更新。', 'Your order was created, but the cart could not be updated.') });
      }
    }
    this.openPayment();
  },

  handleSubmissionError(error, submitted) {
    const uncertain = submitted && (error.network || error.status >= 500 || !error.status);
    if (submitted && !uncertain) wx.removeStorageSync(PENDING_KEY);
    this.setData({ quote: null, error: uncertain ? t('暂时无法确认提交结果。可重试同一次提交。', 'We could not confirm your order. You can safely retry the same submission.') : errorText(error), uncertain });
  },

  openPayment() {
    if (!this.data.orderId || this.openingPayment) return;
    this.openingPayment = true;
    const page = this.data.orderPending ? 'payment' : 'order-detail';
    wx.redirectTo({
      url: `/pages/${page}/${page}?id=${this.data.orderId}`,
      fail: () => this.setData({ error: t('订单页面未能打开，请重试。', 'Cannot open the order. Please try again.') }),
      complete: () => { this.openingPayment = false; },
    });
  },

  openOrders() { wx.switchTab({ url: '/pages/orders/orders' }); },
  openMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
});
