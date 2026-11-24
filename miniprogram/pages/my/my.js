Page({
  data: {
    userInfo: {}
  },

  onLoad() {
    this.loadUserInfo();
  },

  loadUserInfo() {
    const openid = wx.getStorageSync('openid');
    if (openid) {
      this.setData({
        'userInfo.nickname': '用户' + openid.substr(-4),
        'userInfo.phone': wx.getStorageSync('phone') || ''
      });
    }
  },

  goToOrders() {
    wx.switchTab({
      url: '/pages/order/order'
    });
  },

  goToCoupon() {
    wx.navigateTo({
      url: '/pages/coupon/coupon'
    });
  },

  contactUs() {
    wx.showModal({
      title: '联系我们',
      content: '咖啡馆位置：学校咖啡馆\n营业时间：8:00 - 18:00',
      showCancel: false
    });
  },

  about() {
    wx.showModal({
      title: '关于APlus Café',
      content: 'APlus Café - 我们学校的咖啡馆\n\n提供优质咖啡和饮品',
      showCancel: false
    });
  }
});
