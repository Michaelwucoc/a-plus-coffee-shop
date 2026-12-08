// 部署时填入已加入小程序 request 合法域名的 HTTPS 地址（包含 /api）。
const DEPLOY_API_URL = '';
const API_BASE = DEPLOY_API_URL || 'http://localhost:3001/api';

module.exports = { API_BASE, DEPLOY_API_URL };
