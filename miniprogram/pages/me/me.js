const { request, hasSession } = require('../../utils/api');
const { syncPage, setLanguage, t, errorText } = require('../../utils/locale');

const COPY = {
  heading: ['我的', 'Me'],
  retry: ['重试', 'Retry'],
  loading: ['正在加载个人资料', 'Loading profile…'],
  guest: ['游客', 'Guest'],
  guestInfo: ['可以直接浏览菜单。登录后可查看自己的订单和优惠券。首次登录会用微信身份标识创建顾客账户；进入结算也会建立此会话。', 'You can browse the menu as a guest. Sign in to view your orders and coupons. First sign-in creates a customer account using your WeChat identifier. Checkout also starts this session.'],
  signIn: ['微信登录 / 注册', 'Sign in / register with WeChat'],
  profile: ['顾客账户', 'Customer account'],
  customer: ['已登录 · 顾客', 'Signed in · Customer'],
  staffRole: ['已登录 · 店员', 'Signed in · Staff'],
  edit: ['完善 / 编辑资料', 'Edit profile'],
  purpose: ['昵称用于显示称呼，手机号可供门店联系本人。两项均可跳过，不影响点单。', 'Your nickname identifies you, and your number lets the shop contact you about orders. Both are optional.'],
  nickname: ['昵称（选填）', 'Nickname (optional)'],
  enterName: ['手动输入或选择微信昵称', 'Type or select a WeChat nickname'],
  phone: ['手机号（选填）', 'Phone number (optional)'],
  enterPhone: ['手工输入，或留空', 'Type a phone number or leave blank'],
  wechatPhone: ['使用微信手机号', 'Use WeChat phone number'],
  selected: ['已选择微信手机号，保存时才会获取并写入资料。', 'We\'ll retrieve and store the selected number when you save.'],
  manual: ['改为手工填写', 'Enter manually instead'],
  denied: ['未获取微信手机号，可手工填写或跳过。', 'No number was retrieved. Enter one manually or skip.'],
  phoneFailed: ['未确认保存成功，可重新授权、手工填写或跳过。', 'Could not confirm the save. Authorize again, enter the number manually, or skip.'],
  cancel: ['取消', 'Cancel'], save: ['保存资料', 'Save profile'],
  coupons: ['优惠券', 'Coupons'], available: ['张可用', 'available'],
  orders: ['我的订单', 'My orders'], pickup: ['单已付款待取', 'awaiting pickup'],
  staff: ['店员工作台', 'Staff workspace'],
};

function maskPhone(phone) { return phone ? `•••• ${phone.slice(-4)}` : ''; }

Page({
  data: { profile: null, loading: false, error: '', editing: false, nickname: '', phone: '', saving: false, saveError: '', phoneState: '', maskedPhone: '' },
  applyLanguage() { syncPage(this, COPY, ['我的', 'Me'], true); },
  toggleLanguage() {
    setLanguage(this.data.lang === 'en' ? 'zh' : 'en');
    this.applyLanguage();
    if (this.data.saveError) this.setData({ saveError: '' });
  },
  onShow() { this.applyLanguage(); return this.load(); },
  onUnload() { this.unloaded = true; this.phoneCode = ''; },
  async onPullDownRefresh() {
    try { await this.load(); } finally { wx.stopPullDownRefresh(); }
  },
  signIn() { return this.load(true); },
  async load(explicit = false) {
    if (this.loadingProfile || this.data.saving || this.data.editing) return;
    if (explicit !== true && !hasSession()) return;
    this.loadingProfile = true;
    this.setData({ loading: true, error: '' });
    try {
      const profile = await request('/me');
      if (!this.unloaded) this.setData({ profile, maskedPhone: maskPhone(profile.phone) });
    } catch (error) {
      if (!this.unloaded) this.setData({ profile: null, maskedPhone: '', error: errorText(error, t('资料加载失败，请重试', 'Cannot load your profile. Please try again.')) });
    } finally {
      this.loadingProfile = false;
      if (!this.unloaded) this.setData({ loading: false });
    }
  },
  edit() {
    const { profile } = this.data;
    if (!profile || this.loadingProfile) return;
    this.phoneCode = '';
    this.setData({ editing: true, nickname: profile.nickname || '', phone: profile.phone || '', saveError: '', phoneState: '' });
  },
  closeEdit() {
    if (this.data.saving) return;
    this.phoneCode = '';
    this.setData({ editing: false, nickname: '', phone: '', saveError: '', phoneState: '' });
  },
  changeNickname(event) { this.setData({ nickname: event.detail.value, saveError: '' }); },
  changePhone(event) { this.setData({ phone: event.detail.value, saveError: '' }); },
  selectPhone(event) {
    if (!this.data.editing || this.data.saving) return;
    const { errMsg, code } = event.detail || {};
    this.phoneCode = errMsg === 'getPhoneNumber:ok' && typeof code === 'string' ? code : '';
    this.setData({ phoneState: this.phoneCode ? 'selected' : 'denied', saveError: '' });
  },
  manualPhone() {
    this.phoneCode = '';
    this.setData({ phoneState: '', saveError: '' });
  },
  async save(event) {
    if (this.data.saving || this.loadingProfile || !this.data.editing) return;
    const form = event.detail.value;
    const nickname = form.nickname.trim();
    const phoneCode = this.phoneCode;
    const phone = (form.phone || '').trim();
    const profile = this.data.profile;
    const data = {};
    if (nickname !== profile.nickname) data.nickname = nickname;
    if (phoneCode) data.phoneCode = phoneCode;
    else if (phone !== profile.phone) {
      if (phone && !/^(?:\d{11}|\+[1-9]\d{6,14})$/.test(phone)) {
        this.setData({ saveError: t('请输入 11 位手机号，或带 + 国家码的国际号码。', 'Enter 11 digits or an international number starting with +.') });
        return;
      }
      data.phone = phone;
    }
    if (!Object.keys(data).length) return this.closeEdit();
    this.setData({ saving: true, saveError: '' });
    try {
      const updated = await request('/me', { method: 'PUT', data });
      if (this.unloaded) return;
      this.setData({ profile: { ...profile, ...updated }, maskedPhone: maskPhone(updated.phone), editing: false, nickname: '', phone: '', phoneState: '' });
      wx.showToast({ title: t('资料已保存', 'Profile saved'), icon: 'success' });
    } catch (error) {
      if (!this.unloaded) this.setData({ phoneState: phoneCode ? 'failed' : '', saveError: phoneCode ? '' : errorText(error, t('资料保存失败，请重试', 'Cannot save the profile. Please try again.')) });
    } finally {
      this.phoneCode = '';
      if (!this.unloaded) this.setData({ saving: false });
    }
  },
  openOrders() { wx.switchTab({ url: '/pages/orders/orders' }); },
  openCoupons() { wx.navigateTo({ url: '/pages/coupons/coupons' }); },
  openStaff() {
    if (this.data.profile && this.data.profile.role === 'staff' && !this.data.error) wx.navigateTo({ url: '/pages/staff/staff' });
  },
});
