const { request, money } = require('../../utils/api');
const { syncPage, t, field, errorText } = require('../../utils/locale');

const TABS = [{ key: 'mine', label: '我的券', en: 'My coupons' }, { key: 'center', label: '领券中心', en: 'Coupon center' }];
const STATE = { unused: ['可使用', 'Available'], used: ['已使用', 'Used'], locked: ['待付款订单占用', 'Reserved for a pending order'] };

function couponView(coupon, tab) {
  const isPercent = coupon.type === 'discount';
  const rules = [coupon.minAmount ? t(`满 ¥${money(coupon.minAmount)} 可用`, `Minimum spend ¥${money(coupon.minAmount)}`) : t('无门槛', 'No minimum spend')];
  if (isPercent && coupon.maxOff > 0) rules.push(t(`最高减 ¥${money(coupon.maxOff)}`, `up to ¥${money(coupon.maxOff)} off`));
  const active = tab === 'center' ? coupon.canClaim : !coupon.expired && coupon.status === 'unused';
  let validity = '';
  if (tab === 'mine' && coupon.expiresAt) validity = t(`${coupon.expiresAt} 到期`, `Expires ${coupon.expiresAt}`);
  if (tab === 'center') {
    const limits = [];
    if (coupon.validDays > 0) limits.push(t(`领取后 ${coupon.validDays} 天内有效`, `Valid for ${coupon.validDays} days after claiming`));
    if (coupon.endAt) limits.push(t(`${coupon.endAt} 活动结束`, `Offer ends ${coupon.endAt}`));
    validity = limits.join(t('，', ', '));
  }
  return {
    ...coupon,
    name: field(coupon, 'name'),
    description: field(coupon, 'description'),
    valueText: isPercent ? t(`${coupon.value / 10} 折`, `${100 - coupon.value}% off`) : `¥${money(coupon.value)}`,
    rules: rules.join(t('，', ', ')),
    validity,
    active,
    badge: tab === 'mine' ? (coupon.expired ? t('已过期', 'Expired') : t(...(STATE[coupon.status] || ['不可使用', 'Unavailable'])))
      : (coupon.soldOut ? t('已领完', 'Sold out') : t('已达领取上限', 'Claim limit reached')),
  };
}

const COPY = {
  heading: ["优惠券", "Coupons"],
  code: ["兑换码", "Redemption code"],
  enter: ["输入兑换码", "Enter redemption code"],
  redeem: ["兑换", "Redeem"],
  retry: ["重试", "Retry"],
  loading: ["正在加载优惠券", "Loading coupons…"],
  emptyMine: ["还没有优惠券，可在领券中心领取。", "No coupons yet. Visit the coupon center to claim one."],
  emptyCenter: ["当前没有开放领取的优惠券。", "No coupons available to claim right now."],
  claim: ["领取", "Claim"],
  order: ["去点单", "Order now"],
};

Page({
  data: { tabs: TABS, tab: 'mine', list: [], loading: true, error: '', code: '', action: null, actionError: '', feedback: '' },
  onShow() {
    syncPage(this, COPY, ['优惠券', 'Coupons']);
    this.setData({ tabs: TABS.map(({ key, label, en }) => ({ key, label: t(label, en) })) });
    this.load();
  },
  onUnload() {
    this.unloaded = true;
    this.loadJob = null;
  },
  async onPullDownRefresh() {
    try { await this.load(); } finally { wx.stopPullDownRefresh(); }
  },
  chooseTab(event) {
    const tab = event.currentTarget.dataset.tab;
    if (tab === this.data.tab || this.data.action) return;
    this.setData({ tab, list: [], actionError: '', feedback: '' });
    this.load();
  },
  openMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  changeCode(event) { this.setData({ code: event.detail.value, actionError: '', feedback: '' }); },
  async load() {
    const tab = this.data.tab;
    const job = {};
    this.loadJob = job;
    this.setData({ loading: true, error: '' });
    try {
      const coupons = await request(`/coupons/${tab}`);
      if (this.loadJob !== job) return;
      const list = coupons.map((coupon) => couponView(coupon, tab));
      if (tab === 'mine') list.sort((a, b) => Number(b.active) - Number(a.active));
      this.setData({ list });
    } catch (error) {
      if (this.loadJob === job) this.setData({ error: errorText(error, t('优惠券加载失败，请重试', 'Cannot load coupons. Please try again.')) });
    } finally {
      if (this.loadJob === job) this.setData({ loading: false });
    }
  },
  claim(event) {
    const id = Number(event.currentTarget.dataset.id);
    if (this.data.tab !== 'center' || !this.data.list.some((coupon) => coupon.id === id && coupon.active)) return;
    return this.apply(id, `/coupons/${id}/claim`, undefined, t('优惠券已领取。', 'Coupon claimed.'));
  },
  redeem() {
    const code = this.data.code.trim();
    if (!code) {
      this.setData({ actionError: t('请输入兑换码', 'Enter a redemption code.') });
      return;
    }
    return this.apply('redeem', '/coupons/redeem', { code }, t('已兑换优惠券。', 'Coupon redeemed.'));
  },
  async apply(action, path, data, feedback) {
    if (this.data.action || this.unloaded) return;
    this.setData({ action, actionError: '', feedback: '' });
    try {
      await request(path, { method: 'POST', data });
      if (this.unloaded) return;
      this.setData(action === 'redeem' ? { feedback, tab: 'mine', code: '', list: [] } : { feedback });
      await this.load();
    } catch (error) {
      if (!this.unloaded) this.setData({ actionError: errorText(error, t('操作未完成，请重试', 'Action unsuccessful. Please try again.')) });
    } finally {
      if (!this.unloaded) this.setData({ action: null });
    }
  },
});
