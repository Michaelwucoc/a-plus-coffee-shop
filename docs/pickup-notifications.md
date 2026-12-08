# 微信一次性取餐提醒

顾客在本人已付款订单的详情页点击「微信提醒我取餐」，并在微信弹窗同意后才会登记本单。制作完成时，微信消息可跳回这笔订单。拒绝、客户端版本过低或门店尚未配置时，顾客仍可在详情页查看取餐状态。

## 配置

1. 在与小程序及服务端 `WX_APPID` 对应的微信公众平台账号中开通订阅消息，选用符合门店类目的一次性取餐模板。从「我的模板」复制模板 ID 和所选关键词的实际键名，例如 `character_string1`。不同账号及模板的键名可能不同。
2. 将以下值放入服务进程环境。`WX_APPID`、`WX_SECRET` 复用微信登录配置，密钥只保存在服务端。小程序从本人订单详情获取可申请的模板 ID。

   ```sh
   WX_PICKUP_TEMPLATE_ID=<我的模板中的ID>
   WX_PICKUP_FIELDS='{"character_string1":"pickupNo","time2":"readyAt","thing3":"shopName"}'
   WX_PICKUP_MINIPROGRAM_STATE=formal
   ```

   示例的字段映射需按自己的模板替换。左侧为微信字段键，右侧为服务端数据来源。`pickupNo` 是含前缀的取餐号，`orderNo` 是订单编号，`readyAt` 是门店当地出餐时间（到分钟），`shopName` 是店名（最多 20 字），`notice` 是「已出餐，请凭取餐号到店领取」。请确保所选值满足微信字段的长度、字符和类型要求，尤其不要把含字母的取餐号配给纯数字字段。
3. `WX_PICKUP_MINIPROGRAM_STATE` 可取 `formal`（默认）、`trial` 或 `developer`，决定消息链接打开的小程序版本。确认该版本含 `pages/order-detail/order-detail`，并为小程序配置服务端 HTTPS 请求域名。更新进程环境后重启服务。缺少凭据、模板 ID 或有效映射时，详情页显示提醒暂不可用。

## 登记和发送

- 详情页在用户点击时调用 `wx.requestSubscribeMessage`，仅对应模板返回 `accept` 才向 `/api/orders/:id/pickup-subscription` 提交 `templateId` 和 `decision: "accept"`。服务端根据已有登录身份及数据库确定收件人，并校验订单归属、支付时间、取餐号和 `paid` / `making` 状态。开发身份、模拟支付以及退款中或待核对的订单不能登记。
- 客户端上报的同意结果并非微信签名凭证。微信实际持有的一次性订阅资格由微信发送接口校验。重复登记同一订单只保留一行。服务端不接受客户端指定的收件人、消息字段或跳转页。
- 后台和小程序店员端都通过订单状态服务出餐。仅实际进入 `ready` 时触发，直接核销为 `completed` 不触发。消息请求在订单状态提交后执行。请求前再次核对收件人、模板、订单及退款状态。
- 每笔订单最多发起一次消息 POST。SQLite 保存发送权后才访问微信。对微信拒绝、超时、响应不明或进程中断均不自动重发。这样可能漏发一条提醒，但不会因重试重复消费一次性授权。订单详情页始终可核对实际出餐状态。

## 核对结果

可按 `order_id` 查询独立表 `pickup_notifications` 的 `state`、`result_code`、`updated_at`。`bound` 表示已登记，`sending` 表示已领取发送权、结果待确认（中断时可能停留于此），`accepted` 仅表示微信接口返回 `errcode: 0`，无法据此确认用户收到或读到消息。`failed` 记录明确错误，如微信拒绝接收的 `43101` 或取令牌失败的 `token`。`unknown` 表示网络或响应结果不明，`skipped` 表示发送前资格或配置已变更。排查时不要公开收件人、AppSecret 或 access token。

在 `server` 目录执行 `node --test test/pickup-notifications.test.js`。测试使用临时 SQLite 和模拟微信接口，无需微信凭据。
