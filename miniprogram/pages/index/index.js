Page({
  data: {
    hotItems: [
      { id: 1, name: '经典美式', price: 9.9 },
      { id: 2, name: '香草拿铁', price: 19 },
      { id: 3, name: '抹茶拿铁', price: 20 },
      { id: 4, name: '焦糖拿铁', price: 18 }
    ]
  },

  onLoad() {
    // 检查登录状态
    const openid = wx.getStorageSync('openid');
    if (!openid) {
      // 需要登录
      wx.login({
        success: (res) => {
          console.log('已初始化登录状态');
        }
      });
    }
  },

  goToMenu() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  },

  goToCart() {
    wx.switchTab({
      url: '/pages/cart/cart'
    });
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
  }
});
