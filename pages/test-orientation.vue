<template>
  <div class="orientation-test">
    <h1>横屏检测测试</h1>
    <div class="status-card">
      <p><strong>当前方向:</strong> {{ orientation }}</p>
      <p><strong>是否横屏:</strong> {{ isLandscapeMode ? '是' : '否' }}</p>
      <p><strong>窗口尺寸:</strong> {{ windowSize.width }} x {{ windowSize.height }}</p>
    </div>
    
    <div class="controls">
      <van-button type="primary" @click="refreshStatus">刷新状态</van-button>
      <van-button type="info" @click="toggleMask">切换遮罩</van-button>
    </div>

    <!-- 横屏遮罩 -->
    <div id="landscape-mask" class="landscape-mask">
      <div class="mask-content">
        <p>请旋转设备至竖屏模式</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useOrientation, useLandscapeMask } from '~/composables/notice.js'

const { isLandscape, getOrientation } = useOrientation()
const { toggleMask, initMask } = useLandscapeMask()

const isLandscapeMode = ref(false)
const orientation = ref('portrait')
const windowSize = ref({ width: 0, height: 0 })

// 刷新状态
const refreshStatus = () => {
  isLandscapeMode.value = isLandscape()
  orientation.value = getOrientation()
  windowSize.value = {
    width: process.client ? window.innerWidth : 0,
    height: process.client ? window.innerHeight : 0
  }
}

let cleanup = null

onMounted(() => {
  refreshStatus()
  cleanup = initMask()
  
  // 监听窗口变化
  if (process.client) {
    window.addEventListener('resize', refreshStatus)
  }
})

onUnmounted(() => {
  if (cleanup) {
    cleanup()
  }
  if (process.client) {
    window.removeEventListener('resize', refreshStatus)
  }
})
</script>

<style scoped>
.orientation-test {
  padding: 1.25rem;
  min-height: 100vh;
  background: #f5f5f5;
}

.status-card {
  background: white;
  padding: 1.25rem;
  border-radius: 0.5rem;
  margin: 1.25rem 0;
  box-shadow: 0 0.125rem 0.25rem rgba(0,0,0,0.1);
}

.status-card p {
  margin: 0.625rem 0;
  font-size: 1rem;
}

.controls {
  display: flex;
  gap: 0.625rem;
  justify-content: center;
  margin: 1.25rem 0;
}

/* 横屏遮罩样式 */
.landscape-mask {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  z-index: 9999;
  justify-content: center;
  align-items: center;
}

.mask-content {
  background: white;
  padding: 2.5rem;
  border-radius: 0.625rem;
  text-align: center;
}

.mask-content p {
  font-size: 1.125rem;
  color: #333;
  margin: 0;
}

/* 横屏模式下的body样式 */
.landscape-mode {
  overflow: hidden;
}
</style>