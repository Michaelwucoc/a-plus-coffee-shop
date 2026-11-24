# 快速开始指南

## 一、后端服务启动（3分钟）

### 步骤1：准备环境
```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
npm install

# 3. 复制环境配置
cp .env.example .env
```

### 步骤2：配置环境变量
编辑 `backend/.env`，填入你的配置：

```env
# 数据库
MONGODB_URI=mongodb://localhost:27017/aplus-cafe

# JWT密钥（可自定义）
JWT_SECRET=aplus-cafe-secret-key-2024

# 服务端口
PORT=3000

# 易支付配置（需要从易支付获取）
MERCHANT_ID=YOUR_MERCHANT_ID
MERCHANT_KEY=YOUR_MERCHANT_KEY
YEPAY_API_URL=https://api.yepay.com

# 回调URL（部署时更换为实际地址）
RETURN_URL=http://localhost:3000/payment/return
NOTIFY_URL=http://localhost:3000/payment/notify
```

### 步骤3：启动服务

**开发模式**（带自动重启）
```bash
npm run dev
```

**生产模式**
```bash
npm start
```

✅ 服务运行在 `http://localhost:3000`

---

## 二、管理后台启动（2分钟）

### 步骤1：准备环境
```bash
# 1. 进入admin目录
cd admin

# 2. 安装依赖
npm install
```

### 步骤2：启动开发服务器
```bash
npm run dev
```

✅ 管理后台运行在 `http://localhost:5173`

**默认登录**：
- 账号：admin
- 密码：123456（需要后端实现认证）

---

## 三、小程序开发（需要微信开发者工具）

### 步骤1：下载工具
从[微信公众平台](https://mp.weixin.qq.com/)下载微信开发者工具

### 步骤2：打开项目
1. 启动微信开发者工具
2. 选择"导入项目"
3. 选择 `miniprogram` 文件夹
4. 输入你的 AppID（无小程序账号可使用测试号）

### 步骤3：配置API地址
修改 `miniprogram/app.js`：

```javascript
globalData: {
  apiBase: 'http://localhost:3000', // 改为你的后端地址
  openid: null
}
```

### 步骤4：测试
- 在开发者工具中点击"编译"
- 在模拟器中测试功能

---

## 四、核心功能测试

### 1. 菜单浏览
- 进入小程序
- 点击"菜单"tab
- 选择不同分类查看商品
- 点击"+"添加到购物车

### 2. 购物车操作
- 点击"购物车"tab
- 修改商品数量
- 点击"选择优惠券"（可选）
- 点击"结账"

### 3. 下单流程
- 填写收货人信息
- 选择配送方式
- 确认订单金额
- 点击"确认下单并支付"

### 4. 支付流程
- 跳转到易支付页面
- 完成支付（测试环境可用测试卡）
- 返回查看订单详情
- 获取取餐码

### 5. 订单管理
- 点击"订单"tab查看订单列表
- 点击订单查看详情和取餐码
- 确认取餐后订单完成

### 6. 优惠券管理
- 点击"我的"tab
- 查看优惠券列表
- 在下单时使用优惠券

---

## 五、管理后台操作

### 1. 菜单管理
- 进入菜单管理页面
- 点击"添加菜单项"
- 填写菜单信息（名称、价格等）
- 编辑或删除菜单

### 2. 订单管理
- 查看实时订单列表
- 更新订单状态（待制作 → 制作中 → 待取餐 → 已完成）
- 查看订单详情

### 3. 优惠券管理
- 创建新优惠券
- 设置折扣金额、最低消费、有效期
- 启用/禁用优惠券

### 4. 用户管理
- 查看用户列表
- 查看用户信息和优惠券

---

## 六、易支付集成配置

### 获取商户信息

1. 登录[易支付官网](https://www.yepay.com)
2. 注册商户账户
3. 实名认证
4. 获取以下信息：
   - Merchant ID（商户ID）
   - Merchant Key（商户密钥）

### 在项目中配置

编辑 `backend/.env`：
```env
MERCHANT_ID=your_actual_merchant_id
MERCHANT_KEY=your_actual_merchant_key
```

### 测试支付

易支付提供了测试环境，你可以使用测试卡号进行支付测试。

---

## 七、常见问题

### Q: 启动时提示 MongoDB 连接失败
**A**: 确保 MongoDB 已启动
```bash
# macOS
brew services start mongodb-community

# Linux
sudo service mongod start
```

### Q: 前端无法连接到后端
**A**: 检查以下几点：
1. 后端服务是否运行在 3000 端口
2. 小程序中的 `apiBase` 地址是否正确
3. 检查防火墙设置

### Q: 支付总是失败
**A**: 检查以下内容：
1. 易支付商户信息是否正确配置
2. 支付URL回调地址是否可访问
3. 金额计算是否正确

### Q: 优惠券无法使用
**A**: 检查以下内容：
1. 优惠券是否已启用
2. 优惠券是否已过期
3. 订单金额是否满足最低消费

---

## 八、下一步

- [ ] 配置真实的易支付账户
- [ ] 部署到云服务器
- [ ] 配置域名和HTTPS
- [ ] 完善用户认证系统
- [ ] 添加更多营销功能
- [ ] 性能优化和监控

---

需要帮助？查看 `DOCUMENTATION.md` 获取完整文档。
