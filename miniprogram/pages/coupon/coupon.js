Page({
  data: {
    coupons: [],
    selectedCoupon: null,
    source: ''
  },

  onLoad(options) {
    this.setData({ source: options.source || 'my' });
    this.loadCoupons();
  },

  loadCoupons() {
    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: `${getApp().globalData.apiBase}/coupons/my`,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.code === 0) {
          this.setData({
            coupons: res.data.data,
            selectedCoupon: wx.getStorageSync('selectedCoupon')
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '加载失败', icon: 'error' });
      }
    });
  },

  selectCoupon(e) {
    const coupon = e.currentTarget.dataset.coupon;

    if (this.data.source === 'cart') {
      wx.setStorageSync('selectedCoupon', coupon);
      wx.navigateBack();
    } else {
      this.setData({ selectedCoupon: coupon });
    }
  },

  useCoupon() {
    if (!this.data.selectedCoupon) {
      wx.showToast({ title: '请选择优惠券', icon: 'error' });
      return;
    }

    wx.switchTab({ url: '/pages/cart/cart' });
  }
});
