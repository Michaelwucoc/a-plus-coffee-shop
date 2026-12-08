const { request, hasSession, money } = require('../../utils/api');
const { presentOrder } = require('../orders/order-view');
const { syncPage, setLanguage, localizedShop, errorText } = require('../../utils/locale');
const { english, names } = require('../menu/menu-copy');
const { productImage, markBroken } = require('../../utils/images');
const { focusMenu } = require('../../utils/menu-focus');

const FEATURED_LIMIT = 8;
const TONES = ['latte', 'matcha', 'berry', 'sky'];

const COPY = {
  logo: ["Aplus 标志", "Aplus logo"],
  unavailable: ["营业状态暂不可用", "Store status unavailable"],
  reload: ["重新加载", "Reload"],
  checking: ["正在查询营业状态…", "Checking store hours…"],
  queue: ["单制作中", "in preparation"],
  hours: ["今日营业", "Hours today"],
  order: ["开始点单", "Order now"],
  browse: ["浏览菜单", "Browse menu"],
  notice: ["门店通知", "Store notice"],
  store: ["门店信息", "Store details"],
  address: ["地址", "Address"],
  phone: ["电话", "Phone"],
  pickup: ["线上下单 · 到店自取", "Order online · Pick up in store"],
  current: ["当前订单", "Current order"],
  pickupNo: ["取餐号", "Pickup number"],
  awaiting: ["待支付", "Awaiting payment"],
  pay: ["去支付", "Pay now"],
  view: ["查看", "View"],
  call: ["拨打", "Call"],
  copy: ["复制", "Copy"],
  copied: ["地址已复制", "Address copied"],
  featured: ["店长推荐", "Barista picks"],
  featuredHint: ["今天就喝这一杯", "Start with one of these"],
  popular: ["人气榜", "Most ordered"],
  popularHint: ["大家都在点", "What everyone's having"],
  categories: ["全部分类", "Browse by category"],
  all: ["查看全部", "See all"],
  items: ["款", "drinks"],
  sold: ["已售", "sold"],
  soldOut: ["售罄", "Sold out"],
  coupons: ["领券中心", "Coupons"],
  couponsHint: ["领取优惠", "Save on drinks"],
  orders: ["我的订单", "My orders"],
  ordersHint: ["进度与历史", "Track & history"],
  contact: ["联系门店", "Call store"],
  contactHint: ["电话咨询", "Ask us anything"],
};

Page({
  data: { shop: null, loading: true, error: '', current: null, featured: [], popular: [], categories: [] },

  applyLanguage() {
    syncPage(this, COPY, ['Aplus', 'Aplus'], true);
    if (this.rawShop) this.setData({ shop: localizedShop(this.rawShop) });
    if (this.shopError) this.setData({ error: errorText(this.shopError) });
    if (this.rawCurrent) this.setData({ current: this.currentView(this.rawCurrent) });
    this.showMenu();
  },
  toggleLanguage() {
    setLanguage(this.data.lang === 'en' ? 'zh' : 'en');
    this.applyLanguage();
  },
  onShow() { this.applyLanguage(); this.loadShop(); this.loadCurrent(); this.loadMenu(); },

  onPullDownRefresh() {
    Promise.all([this.loadShop(), this.loadCurrent(), this.loadMenu()]).finally(() => wx.stopPullDownRefresh());
  },

  // Highlights are optional: if the menu cannot load, the home page simply leaves them out.
  async loadMenu() {
    try {
      this.rawMenu = await request('/menu', { auth: false });
      this.showMenu();
    } catch { /* The menu tab shows the full error. */ }
  },
  drinkView(product) {
    const { lang } = this.data;
    const tag = (product.tags || [])[0] || '';
    return {
      id: product.id, categoryId: product.categoryId, ...names(product, lang), initial: Array.from(names(product, lang).label)[0] || '', amount: money(product.price),
      image: productImage(product.image), tag: lang === 'en' ? english(tag) : tag, sold: product.sold || 0,
      soldOut: product.status === 'soldout',
    };
  },
  showMenu() {
    const menu = this.rawMenu;
    if (!menu || !this.data.ui) return;
    const all = menu.reduce((list, cat) => list.concat(cat.products), []);
    const bySales = all.slice().sort((a, b) => (b.sold || 0) - (a.sold || 0));
    let picks = all.filter((p) => p.featured);
    if (!picks.length) picks = bySales.slice(0, FEATURED_LIMIT);
    const popular = bySales.filter((p) => p.sold > 0).slice(0, 3);
    const categories = menu.map((cat, index) => ({
      id: cat.id, ...names(cat, this.data.lang), initial: Array.from(names(cat, this.data.lang).label)[0] || '', count: cat.products.length, tone: TONES[index % TONES.length],
      image: productImage((cat.products.find((p) => productImage(p.image)) || {}).image),
    }));
    this.setData({
      featured: picks.slice(0, FEATURED_LIMIT).map((p) => this.drinkView(p)),
      popular: popular.map((p, index) => ({ ...this.drinkView(p), rank: index + 1 })),
      categories,
    });
  },
  openDrink(event) {
    const { id, category } = event.currentTarget.dataset;
    focusMenu({ productId: id, categoryId: category });
    this.openMenu();
  },
  openCategory(event) {
    focusMenu({ categoryId: event.currentTarget.dataset.id });
    this.openMenu();
  },
  openCoupons() { wx.navigateTo({ url: '/pages/coupons/coupons' }); },
  openOrders() { wx.switchTab({ url: '/pages/orders/orders' }); },
  imageFailed(event) {
    const { url } = event.currentTarget.dataset;
    markBroken(url);
    const patch = {};
    ['featured', 'popular', 'categories'].forEach((key) => {
      this.data[key].forEach((item, index) => { if (item.image === url) patch[`${key}[${index}].image`] = ''; });
    });
    this.setData(patch);
  },

  // Guests browse without signing in, so only look up orders for an existing session.
  async loadCurrent() {
    if (!hasSession()) return;
    try {
      const list = await request('/orders', { data: { tab: 'active', page: 1, size: 5 } });
      const order = list.find((item) => ['paid', 'making', 'ready'].includes(item.status)) || list[0] || null;
      this.rawCurrent = order;
      this.setData({ current: order ? this.currentView(order) : null });
    } catch {
      // The shortcut is optional; the orders tab shows the full error.
    }
  },
  currentView(order) {
    const view = presentOrder(order, this.data.lang);
    return { id: view.id, status: view.status, pickupNo: view.pickupNo, statusText: view.statusText, badge: view.badge, total: money(order.total), pending: order.status === 'pending' };
  },
  openCurrent() {
    const order = this.data.current;
    if (!order) return;
    const page = order.pending ? 'payment' : 'order-detail';
    wx.navigateTo({ url: `/pages/${page}/${page}?id=${order.id}` });
  },

  async loadShop() {
    if (this.fetching) return;
    this.fetching = true;
    this.shopError = null;
    this.setData({ loading: true, error: '' });
    try {
      const shop = await request('/shop', { auth: false });
      this.rawShop = shop;
      this.setData({ shop: localizedShop(shop) });
    } catch (error) {
      this.shopError = error;
      this.setData({ error: errorText(error) });
    } finally {
      this.fetching = false;
      this.setData({ loading: false });
    }
  },

  openMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  callShop() {
    const phone = this.data.shop && this.data.shop.phone;
    if (phone) wx.makePhoneCall({ phoneNumber: String(phone).replace(/[^\d+]/g, ''), fail() {} });
  },
  copyAddress() {
    const address = this.data.shop && this.data.shop.address;
    if (address) wx.setClipboardData({ data: address, success: () => wx.showToast({ title: this.data.ui.copied, icon: 'none' }) });
  },
});
