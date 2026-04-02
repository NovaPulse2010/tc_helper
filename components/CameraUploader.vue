<template>
  <input ref="fileInput" type="file" accept="image/*" capture="environment" class="hidden" @change="handleFileChange" />
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['uploaded'])

const fileInput = ref(null)

// 父组件调用的方法
const openCamera = () => {
  fileInput.value?.click()
}

// 监听文件选择
const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = () => {
      emit('uploaded', {
        file,
        base64: reader.result
      })
    }
    reader.readAsDataURL(file)
  }
}

// 暴露 openCamera 方法给父组件
defineExpose({
  openCamera
})
</script>
