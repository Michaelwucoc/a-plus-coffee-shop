<template>
  <div class="login-container">
    <div class="login-box">
      <h1>APlus Café 管理后台</h1>
      <el-form :model="loginForm" @submit.prevent="login">
        <el-form-item>
          <el-input
            v-model="loginForm.username"
            placeholder="管理员账号"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            show-password
            clearable
          />
        </el-form-item>
        <el-button type="primary" @click="login" class="login-btn">登录</el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const loginForm = ref({
  username: '',
  password: ''
})

const login = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    ElMessage.error('请输入账号和密码')
    return
  }

  try {
    const response = await axios.post('/api/admin/login', loginForm.value)
    if (response.data.code === 0) {
      localStorage.setItem('adminToken', response.data.data.token)
      ElMessage.success('登录成功')
      router.push('/')
    }
  } catch (error) {
    ElMessage.error('登录失败，请检查账号和密码')
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
}

.login-box h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.login-btn {
  width: 100%;
}
</style>
