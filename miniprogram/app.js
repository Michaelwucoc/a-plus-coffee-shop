App({
  onLaunch() {
    // 检查登录状态
    wx.checkSession({
      success: () => {
        this.getOpenId();
      },
      fail: () => {
        this.login();
      }
    });
  },

  login() {
    wx.login({
      success: (res) => {
        if (res.code) {
          this.getOpenId(res.code);
        }
      }
    });
  },

  getOpenId(code) {
    wx.request({
      url: `${this.globalData.apiBase}/auth/login`,
      method: 'POST',
      data: { code },
      success: (res) => {
        if (res.data.code === 0) {
          wx.setStorageSync('token', res.data.data.token);
          wx.setStorageSync('openid', res.data.data.openid);
          this.globalData.openid = res.data.data.openid;
        }
      }
    });
  },

  globalData: {
    apiBase: 'https://api.aplus-cafe.com', // 替换为实际 API 地址
    openid: null
  }
});
