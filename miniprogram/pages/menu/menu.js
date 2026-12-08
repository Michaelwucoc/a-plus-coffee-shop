const { request, money } = require('../../utils/api');
const { addLine, loadCart, saveCart, summary } = require('../../utils/cart');
const { getLanguage, setLanguage, updateTabBar, localizedShop } = require('../../utils/locale');
const { copy, english, names } = require('./menu-copy');
const { productImage, markBroken } = require('../../utils/images');
const { takeMenuFocus } = require('../../utils/menu-focus');

function optionView(product, selected, lang) {
  let price = product.price;
  let complete = true;
  const spec = [];
  const specEn = [];
  const groups = product.options.map((group, index) => {
    const choices = selected[index];
    if (group.required && !choices.length) complete = false;
    const items = group.items.map((item, itemIndex) => {
      const checked = choices.includes(item.name);
      const en = item.nameEn || english(item.name);
      if (checked) {
        price += item.price;
        spec.push(item.name);
        specEn.push(en);
      }
      return { label: lang === 'en' ? en : item.name, index: itemIndex, checked, extra: item.price ? `+¥${money(item.price)}` : '' };
    });
    const hint = group.multi ? (group.required ? 'requiredMulti' : 'multi') : (group.required ? 'single' : 'optional');
    return { label: lang === 'en' ? group.nameEn || english(group.name) : group.name, hint: copy[lang][hint], index, items };
  });
  return { groups, price, amount: money(price), complete, spec: spec.join(' / '), specEn: specEn.join(' / ') };
}

Page({
  data: {
    lang: 'zh', t: copy.zh, shop: null, shopError: '', categories: [], activeId: null, category: null, products: [],
    query: '', searching: false, focusId: '', loading: true, error: '', cartCount: 0, cartAmount: '0.00', cartBump: false, bag: false, lines: [], option: null, scrollTop: 0,
  },

  onShow() {
    this.applyLanguage(getLanguage());
    updateTabBar();
    const focus = takeMenuFocus();
    this.refresh().then(() => this.applyFocus(focus));
  },
  // Opened from a home-page shortcut: show that category, then bring the drink into view
  // (and open its options when it has any, since that is the next step to order it).
  applyFocus(focus) {
    if (!focus || !this.menu || !this.menu.length) return;
    const owner = this.menu.find((cat) => cat.products.some((p) => p.id === focus.productId));
    const category = owner || this.menu.find((cat) => cat.id === focus.categoryId);
    if (!category) return;
    this.showProducts(category.id, '');
    if (!owner) return;
    const product = owner.products.find((p) => p.id === focus.productId);
    setTimeout(() => {
      this.setData({ focusId: `drink-${product.id}` });
      if (product.options.length) this.openProduct(product.id);
      clearTimeout(this.focusTimer);
      this.focusTimer = setTimeout(() => this.setData({ focusId: '' }), 1800);
    }, 60);
  },
  toggleLanguage() {
    const lang = this.data.lang === 'zh' ? 'en' : 'zh';
    setLanguage(lang);
    this.applyLanguage(lang);
  },
  applyLanguage(lang) {
    this.setData({ lang, t: copy[lang], shop: this.rawShop ? localizedShop(this.rawShop) : null });
    wx.setNavigationBarTitle({ title: copy[lang].nav });
    this.showProducts(this.data.activeId, this.data.query);
    this.updateCart();
  },
  onPullDownRefresh() { return this.refresh().finally(() => wx.stopPullDownRefresh()); },
  async refresh() {
    if (this.fetching) return this.fetching;
    this.product = null;
    this.setData({ loading: true, option: null, bag: false, error: '', shopError: '' });
    this.fetching = Promise.all([this.loadShop(), this.loadMenu()]);
    try { await this.fetching; }
    finally { this.fetching = null; this.setData({ loading: false }); this.updateCart(); }
  },
  async loadShop() {
    try {
      this.rawShop = await request('/shop', { auth: false });
      const shop = localizedShop(this.rawShop);
      this.setData({ shop, shopError: '' });
      if (!shop.isOpen) this.closeOptions();
    } catch (error) {
      this.rawShop = null;
      this.closeOptions();
      this.setData({ shop: null, shopError: error.message });
    }
  },
  async loadMenu() {
    try {
      const menu = await request('/menu', { auth: false });
      this.menu = menu.map((category) => ({ ...category, products: category.products.map((product) => ({
        ...product, amount: money(product.price), options: product.options || [], soldOut: product.status === 'soldout',
        image: productImage(product.image),
      })) }));
      this.showProducts(this.data.activeId, this.data.query);
    } catch (error) { this.menu = []; this.setData({ error: error.message }); }
  },
  showProducts(activeId, query) {
    const menu = this.menu || [];
    const { lang } = this.data;
    const active = menu.find((item) => item.id === activeId) || menu[0];
    const term = query.trim().toLowerCase();
    const matching = term ? menu.reduce((all, cat) => all.concat(cat.products.filter((p) =>
      `${p.name} ${p.nameEn || ''}`.toLowerCase().includes(term))), []) : active ? active.products : [];
    const products = matching.map((p) => ({
      ...p, ...names(p, lang),
      image: productImage(p.image),
      description: lang === 'en' ? p.descriptionEn || english(p.description) : p.description,
      displayTags: lang === 'en' ? (p.tags || []).map(english) : p.tags,
    }));
    this.product = null;
    this.setData({ activeId: active ? active.id : null, query, searching: !!term, products, option: null,
      categories: menu.map((cat) => ({ id: cat.id, label: names(cat, lang).label })),
      category: active && !term ? { ...names(active, lang), note: lang === 'en' ? english(active.note) : active.note } : null,
      scrollTop: this.listOffset || 0,
    }, () => this.setData({ scrollTop: 0 }));
  },
  onListScroll(event) { this.listOffset = event.detail.scrollTop; },
  // A photo that was never uploaded or no longer loads is dropped; the drink shows without one.
  imageFailed(event) {
    const { url } = event.currentTarget.dataset;
    markBroken(url);
    const patch = {};
    this.data.products.forEach((item, index) => { if (item.image === url) patch[`products[${index}].image`] = ''; });
    this.data.lines.forEach((item, index) => { if (item.image === url) patch[`lines[${index}].image`] = ''; });
    if (this.data.option && this.data.option.image === url) patch['option.image'] = '';
    this.setData(patch);
  },
  selectCategory(event) { this.showProducts(event.currentTarget.dataset.id, ''); },
  search(event) { this.showProducts(this.data.activeId, event.detail.value); },
  clearSearch() { this.showProducts(this.data.activeId, ''); },

  selectProduct(event) { this.openProduct(event.currentTarget.dataset.id); },
  openProduct(id) {
    if (!this.canAdd()) return;
    const product = this.data.products.find((item) => item.id === id);
    if (!product || product.soldOut) return;
    if (!product.options.length) { this.addProduct(product, {}, product.price, '', ''); return; }
    this.product = product;
    this.selected = product.options.map((group) => group.required && !group.multi && group.items.length ? [group.items[0].name] : []);
    this.updateOptions();
  },
  chooseOption(event) {
    if (!this.product) return;
    const { groupIndex, itemIndex } = event.currentTarget.dataset;
    const group = this.product.options[groupIndex];
    const name = group.items[itemIndex].name;
    const chosen = this.selected[groupIndex];
    if (group.multi) this.selected[groupIndex] = chosen.includes(name) ? chosen.filter((value) => value !== name) : chosen.concat(name);
    else this.selected[groupIndex] = !group.required && chosen.includes(name) ? [] : [name];
    this.updateOptions();
  },
  updateOptions() {
    this.setData({ bag: false, option: { ...names(this.product, this.data.lang), ...optionView(this.product, this.selected, this.data.lang), image: productImage(this.product.image) } });
  },
  closeOptions() { this.product = null; this.setData({ option: null }); },
  confirmOptions() {
    if (!this.product || !this.data.option.complete || !this.canAdd()) return;
    const options = {};
    this.product.options.forEach((group, index) => { if (this.selected[index].length) options[group.name] = this.selected[index]; });
    const { price, spec, specEn } = this.data.option;
    if (this.addProduct(this.product, options, price, spec, specEn)) this.closeOptions();
  },
  canAdd() { return !this.data.loading && !this.data.error && this.data.shop && this.data.shop.isOpen; },
  addProduct(product, options, price, spec, specEn) {
    try {
      this.updateCart(addLine(product, options, price, spec, specEn));
      wx.showToast({ title: this.data.t.added, icon: 'none', duration: 950 });
      return true;
    } catch (error) {
      const key = ['limitLine', 'limitCart'].find((k) => copy.zh[k] === error.message) || 'addFailed';
      wx.showToast({ title: this.data.t[key], icon: 'none' });
      return false;
    }
  },
  updateCart(cart = loadCart()) {
    const { count, amount } = summary(cart);
    const { lang } = this.data;
    const lines = cart.map((line) => ({ key: line.key, label: names(line, lang).label, qty: line.qty, image: productImage(line.image || this.menuImage(line.productId)),
      detail: lang === 'en' ? line.specEn || (line.spec || '').split(' / ').map(english).join(' / ') : line.spec,
      available: (this.menu || []).some((cat) => cat.products.some((p) => p.id === line.productId && !p.soldOut)),
      amount: money(line.qty * line.unitPrice),
    }));
    const grew = count > this.data.cartCount;
    this.setData({ lines, cartCount: count, cartAmount: amount, bag: !!count && this.data.bag, cartBump: grew ? !this.data.cartBump : this.data.cartBump });
  },
  menuImage(productId) {
    for (const category of this.menu || []) {
      const product = category.products.find((item) => item.id === productId);
      if (product) return product.image;
    }
    return '';
  },
  openBag() { if (this.data.cartCount) this.setData({ bag: true }); },
  closeBag() { this.setData({ bag: false }); },
  changeQty(event) {
    const { key, delta } = event.currentTarget.dataset;
    const cart = loadCart();
    const line = cart.find((item) => item.key === key);
    const step = Number(delta);
    if (!line || ![-1, 1].includes(step)) return;
    if (step > 0 && (!this.canAdd() || line.qty >= 99 || !this.data.lines.some((item) => item.key === key && item.available))) return;
    line.qty += step;
    this.updateCart(saveCart(cart.filter((item) => item.qty > 0)));
  },
  clearBag() {
    const { t } = this.data;
    wx.showModal({ confirmColor: '#3a2a22', cancelColor: '#8a7b70', title: t.clearTitle, confirmText: t.clearConfirm, cancelText: t.cancel, success: ({ confirm }) => {
      if (confirm) this.updateCart(saveCart([]));
    } });
  },
  openCheckout() {
    if (!this.data.cartCount || !this.canAdd()) return;
    this.closeBag();
    wx.navigateTo({ url: '/pages/checkout/checkout' });
  },
});
