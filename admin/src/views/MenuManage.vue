<template>
  <div class="menu-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>菜单管理</span>
          <el-button type="primary" @click="showAddDialog">添加菜单项</el-button>
        </div>
      </template>

      <el-table :data="menuItems" stripe v-loading="loading">
        <el-table-column prop="name" label="名称" width="150" />
        <el-table-column prop="nameEn" label="英文名" width="150" />
        <el-table-column prop="price" label="价格" width="100">
          <template #default="{ row }">¥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="categoryId" label="分类" width="100">
          <template #default="{ row }">{{ getCategoryName(row.categoryId) }}</template>
        </el-table-column>
        <el-table-column prop="description" label="描述" width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="editItem(row)">编辑</el-button>
            <el-button link type="danger" @click="deleteItem(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑菜单项' : '添加菜单项'">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="英文名">
          <el-input v-model="formData.nameEn" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input-number v-model="formData.price" :precision="2" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="formData.categoryId">
            <el-option label="美式类" :value="1" />
            <el-option label="果味美式" :value="2" />
            <el-option label="拿铁类" :value="3" />
            <el-option label="无咖啡夜类" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveItem">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const menuItems = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formData = ref({
  name: '',
  nameEn: '',
  price: 0,
  categoryId: 1,
  description: ''
})

const categories = {
  1: '美式类',
  2: '果味美式',
  3: '拿铁类',
  4: '无咖啡夜类'
}

onMounted(() => {
  loadMenuItems()
})

const loadMenuItems = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/menu')
    menuItems.value = response.data.data
  } catch (error) {
    ElMessage.error('加载菜单失败')
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  isEdit.value = false
  formData.value = {
    name: '',
    nameEn: '',
    price: 0,
    categoryId: 1,
    description: ''
  }
  dialogVisible.value = true
}

const editItem = (item) => {
  isEdit.value = true
  formData.value = { ...item }
  dialogVisible.value = true
}

const saveItem = async () => {
  try {
    if (isEdit.value) {
      await axios.put(`/api/admin/menu/${formData.value._id}`, formData.value)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/admin/menu', formData.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadMenuItems()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const deleteItem = (item) => {
  ElMessageBox.confirm(
    '确定要删除这个菜单项吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await axios.delete(`/api/admin/menu/${item._id}`)
      ElMessage.success('删除成功')
      loadMenuItems()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const getCategoryName = (id) => {
  return categories[id] || '未知'
}
</script>

<style scoped>
.menu-manage {
  padding: 20px;
}
</style>
