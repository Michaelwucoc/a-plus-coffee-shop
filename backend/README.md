# APlus Café 小程序后端

## 功能模块

### 认证模块 (`/auth`)
- `POST /login` - 微信登录，获取JWT Token

### 菜单模块 (`/menu`)
- `GET /items` - 获取所有菜单项
- `GET /category/:categoryId` - 按分类获取菜单项

### 订单模块 (`/orders`)
- `POST /create` - 创建订单（需认证）
- `GET /` - 获取用户订单列表（需认证）
- `GET /:orderId` - 获取订单详情（需认证）
- `PUT /:orderId/status` - 更新订单状态（需认证）
- `POST /confirm-payment` - 确认支付（需认证）

### 优惠券模块 (`/coupons`)
- `GET /my` - 获取我的优惠券（需认证）
- `POST /:couponId/claim` - 领取优惠券（需认证）

## 支付流程

1. 用户下单 → 创建订单 → 调用易支付API生成支付单
2. 易支付返回支付URL
3. 前端跳转到支付页面
4. 支付完成后易支付回调通知后端
5. 后端更新订单状态为已支付

## 安装依赖

```bash
npm install
```

## 配置

复制 `.env.example` 为 `.env` 并填入实际配置

## 启动

```bash
npm start
# 或开发模式
npm run dev
```
