Page({
  data: {
    orderId: '',
    paymentInfo: null,
    paymentStatus: 'pending',
    countDown: 0
  },

  onLoad(options) {
    const { orderId, paymentUrl } = options;
    this.setData({ orderId });

    // 生成易支付支付参数
    this.initPayment(paymentUrl);
  },

  initPayment(paymentUrl) {
    // 解析支付URL获取支付参数
    // 易支付提供 SDK 进行支付
    wx.requestPayment({
      timeStamp: this.data.paymentInfo?.timeStamp,
      nonceStr: this.data.paymentInfo?.nonceStr,
      package: this.data.paymentInfo?.package,
      signType: 'MD5',
      paySign: this.data.paymentInfo?.paySign,
      success: (res) => {
        this.confirmPayment(true);
      },
      fail: (res) => {
        this.confirmPayment(false);
      }
    });
  },

  confirmPayment(success) {
    wx.request({
      url: `${getApp().globalData.apiBase}/orders/confirm-payment`,
      method: 'POST',
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      data: {
        orderId: this.data.orderId,
        success
      },
      success: (res) => {
        if (success) {
          wx.showToast({
            title: '支付成功',
            icon: 'success',
            duration: 1500
          });

          setTimeout(() => {
            wx.navigateTo({
              url: `/pages/orderDetail/orderDetail?orderId=${this.data.orderId}`
            });
          }, 1500);
        } else {
          wx.showToast({
            title: '支付已取消',
            icon: 'error'
          });
          wx.navigateBack();
        }
      }
    });
  }
});
