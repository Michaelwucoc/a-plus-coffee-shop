# APlus Café 微信小程序完整项目文档

## 📱 项目概述

完整的 APlus 咖啡店微信小程序解决方案，包括用户小程序、后端API和管理后台。

**技术栈：**
- 前端：微信小程序原生框架
- 后端：Node.js + Express + MongoDB
- 管理后台：Vue 3 + Element Plus + Vite
- 支付：易支付（YePay）

---

## 📂 项目结构

```
aplus-coffee/
├── miniprogram/              # 小程序前端
│   ├── pages/               # 页面
│   │   ├── menu/           # 菜单页
│   │   ├── cart/           # 购物车页
│   │   ├── order/          # 下单页
│   │   ├── payment/        # 支付页
│   │   ├── orderDetail/    # 订单详情
│   │   ├── coupon/         # 优惠券
│   │   └── my/             # 个人中心
│   ├── app.js              # 应用入口
│   ├── app.json            # 应用配置
│   └── app.wxss            # 全局样式
│
├── backend/                 # 后端API
│   ├── routes/             # 路由
│   │   ├── auth.js         # 认证
│   │   ├── menu.js         # 菜单
│   │   ├── orders.js       # 订单
│   │   └── coupons.js      # 优惠券
│   ├── models/             # 数据模型
│   ├── middlewares/        # 中间件
│   │   ├── auth.js         # JWT认证
│   │   └── payment.js      # 支付处理
│   ├── server.js           # 服务器入口
│   ├── package.json        # 依赖
│   └── .env.example        # 环境变量示例
│
└── admin/                   # 管理后台
    ├── src/
    │   ├── views/          # 页面组件
    │   ├── router/         # 路由
    │   ├── App.vue         # 根组件
    │   └── main.js         # 入口
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 功能模块

### 小程序功能

#### 1. 菜单管理 (`/pages/menu/menu`)
- 分类浏览（美式类、果味美式、拿铁类、无咖啡夜类）
- 菜单搜索
- 添加到购物车

#### 2. 购物车 (`/pages/cart/cart`)
- 查看购物车商品
- 修改数量
- 删除商品
- 优惠券选择
- 价格计算

#### 3. 下单 (`/pages/order/order`)
- 收货信息填写
- 配送方式选择（取餐/配送）
- 订单预览
- 提交订单

#### 4. 支付 (`/pages/payment/payment`)
- 易支付集成
- 支付状态确认
- 支付结果处理

#### 5. 订单详情 (`/pages/orderDetail/orderDetail`)
- 订单状态跟踪
- 取餐码显示
- 商品信息查看
- 价格明细

#### 6. 优惠券 (`/pages/coupon/coupon`)
- 优惠券列表
- 优惠券领取
- 优惠券使用

#### 7. 个人中心 (`/pages/my/my`)
- 用户信息
- 订单历史
- 优惠券管理

---

### 后端API接口

#### 认证模块
```
POST /auth/login              # 微信登录
```

#### 菜单模块
```
GET  /menu/items             # 获取所有菜单项
GET  /menu/category/:id      # 按分类获取菜单
```

#### 订单模块
```
POST /orders/create          # 创建订单
GET  /orders                 # 获取用户订单列表
GET  /orders/:orderId        # 获取订单详情
PUT  /orders/:orderId/status # 更新订单状态
POST /orders/confirm-payment # 确认支付
```

#### 优惠券模块
```
GET  /coupons/my            # 获取用户优惠券
POST /coupons/:couponId/claim # 领取优惠券
```

---

### 管理后台功能

#### 仪表板
- 今日订单数
- 今日销额
- 用户总数
- 菜单数量
- 最近订单列表

#### 菜单管理
- 菜单项增删改查
- 分类管理
- 价格管理

#### 订单管理
- 订单列表
- 订单状态更新
- 取餐码管理
- 订单查询

#### 优惠券管理
- 优惠券创建
- 优惠券编辑
- 优惠券启用/禁用
- 使用情况统计

#### 用户管理
- 用户列表
- 用户信息查看
- 用户优惠券统计

---

## 📊 支付流程

### 易支付集成流程

1. **创建订单**
   - 用户提交订单
   - 后端创建订单记录
   - 调用易支付API生成支付单

2. **生成支付URL**
   ```javascript
   POST https://api.yepay.com/payment/create
   {
     p_id: MERCHANT_ID,
     p_order: orderNo,
     p_money: totalAmount,
     p_desc: "APlus Café Order",
     p_client_ip: clientIP,
     p_return_url: returnURL,
     p_notify_url: notifyURL,
     p_sign: MD5签名
   }
   ```

3. **支付页面**
   - 前端跳转到支付URL
   - 用户在易支付页面完成支付

4. **支付回调**
   - 易支付异步通知后端
   - 后端验证签名
   - 更新订单状态为已支付

5. **支付确认**
   - 前端轮询确认支付状态
   - 或监听支付回调

---

## 🔧 安装与配置

### 后端配置

#### 1. 克隆项目
```bash
git clone <project-url>
cd aplus-coffee/backend
```

#### 2. 安装依赖
```bash
npm install
```

#### 3. 配置环境变量
```bash
cp .env.example .env
```

编辑 `.env` 文件：
```
MONGODB_URI=mongodb://localhost:27017/aplus-cafe
JWT_SECRET=your-jwt-secret-key-here
PORT=3000

# 易支付配置
MERCHANT_ID=your_merchant_id
MERCHANT_KEY=your_merchant_key
YEPAY_API_URL=https://api.yepay.com

RETURN_URL=https://yourdomain.com/payment/return
NOTIFY_URL=https://yourdomain.com/payment/notify
```

#### 4. 启动MongoDB
```bash
mongod
```

#### 5. 启动服务器
```bash
npm start
# 或开发模式
npm run dev
```

服务器将在 `http://localhost:3000` 启动

---

### 管理后台配置

#### 1. 进入admin目录
```bash
cd aplus-coffee/admin
```

#### 2. 安装依赖
```bash
npm install
```

#### 3. 启动开发服务器
```bash
npm run dev
```

访问 `http://localhost:5173`

#### 4. 生产构建
```bash
npm run build
```

---

### 小程序配置

#### 1. 下载微信开发者工具

#### 2. 打开项目
- 在微信开发者工具中打开 `miniprogram` 文件夹

#### 3. 配置AppID
- 修改 `miniprogram/app.json` 中的 `appid`

#### 4. 配置API地址
- 修改 `miniprogram/app.js` 中的 `globalData.apiBase`

#### 5. 测试和发布

---

## 📝 核心数据模型

### User（用户）
```javascript
{
  openid: String,           // 微信openid
  nickname: String,         // 昵称
  avatar: String,           // 头像
  phone: String,            // 电话
  coupons: [ObjectId],      // 优惠券ID数组
  createdAt: Date
}
```

### MenuItem（菜单项）
```javascript
{
  categoryId: Number,       // 分类ID
  name: String,            // 中文名
  nameEn: String,          // 英文名
  description: String,     // 描述
  price: Number,           // 价格
  image: String,           // 图片URL
  specs: [String],         // 规格
  popular: Boolean,        // 是否热销
  createdAt: Date
}
```

### Order（订单）
```javascript
{
  orderNo: String,         // 订单号
  userId: String,          // 用户ID
  items: [{                 // 商品列表
    id: String,
    name: String,
    price: Number,
    quantity: Number
  }],
  subtotal: Number,        // 商品合计
  discountAmount: Number,  // 优惠金额
  couponId: ObjectId,      // 优惠券ID
  deliveryType: String,    // 配送方式
  deliveryFee: Number,     // 配送费
  totalAmount: Number,     // 应付总额
  status: String,          // 状态
  pickupCode: String,      // 取餐码
  recipientName: String,   // 收货人名
  recipientPhone: String,  // 收货人电话
  address: String,         // 配送地址
  remarks: String,         // 备注
  paymentId: String,       // 易支付交易ID
  createdAt: Date,
  updatedAt: Date
}
```

### Coupon（优惠券）
```javascript
{
  name: String,            // 优惠券名称
  discount: Number,        // 折扣金额
  minAmount: Number,       // 最低消费
  maxUsageCount: Number,   // 最大使用数
  currentUsageCount: Number, // 当前使用数
  expireDate: Date,        // 有效期
  description: String,     // 描述
  code: String,            // 优惠券码
  active: Boolean,         // 是否启用
  createdAt: Date
}
```

---

## 🔐 安全性

### 认证
- 使用 JWT Token 进行API认证
- Token 有效期 7 天
- 敏感操作需要重新认证

### 支付
- 易支付 MD5 签名验证
- 金额验证
- 交易ID唯一性

### 数据验证
- 输入参数校验
- 业务逻辑校验
- 权限校验

---

## 🚢 部署指南

### 后端部署（示例：云服务器）

1. **环境准备**
   - Node.js 14+
   - MongoDB 4.0+
   - Nginx（可选）

2. **上传代码**
   ```bash
   scp -r backend/ user@server:/app/
   ```

3. **安装依赖**
   ```bash
   cd /app/backend
   npm install --production
   ```

4. **配置环境**
   ```bash
   cp .env.example .env
   # 编辑 .env 配置
   ```

5. **启动服务**
   ```bash
   npm start
   ```

6. **使用 PM2 守护进程**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "aplus-api"
   pm2 save
   pm2 startup
   ```

### 管理后台部署

1. **构建项目**
   ```bash
   npm run build
   ```

2. **上传dist文件夹**
   ```bash
   scp -r dist/ user@server:/var/www/aplus-admin/
   ```

3. **Nginx配置**
   ```nginx
   server {
     listen 80;
     server_name admin.aplus-cafe.com;
     
     location / {
       root /var/www/aplus-admin/dist;
       index index.html;
       try_files $uri $uri/ /index.html;
     }
     
     location /api/ {
       proxy_pass http://localhost:3000/;
     }
   }
   ```

### 小程序发布

1. 在微信开发者工具中上传体验版本
2. 完成代码审核
3. 发布到正式版本

---

## 📞 支持和联系

有问题或需要帮助，请联系开发团队。

---

## 📄 许可证

MIT License
