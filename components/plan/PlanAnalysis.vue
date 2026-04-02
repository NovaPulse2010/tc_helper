<template>
  <div class="plan-analysis bg-card">
    <!-- 未支付遮罩 -->
    <div v-if="!isPaid" class="analysis-mask">
      <div class="mask-content">
        <div class="mask-title">
          <img 
            src="https://file.jiezuscores.com/web/icon_suo_20.svg" 
            alt=""
          />
          <span>解锁后查看<i class="highlight">专家分析</i></span>
        </div>
        <!-- v-if="showCountdown" -->
        <p class="mask-subtitle">
          距离购买结束仅剩
        </p>
        
        <div  class="mask-countdown">
          <slot name="countdown"></slot>
        </div>
      </div>
      
      <!-- 模糊文字背景 -->
      <div class="blur-background">
        高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字
高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字高斯模糊示例文字
      </div>
    </div>
    
    <!-- 已支付：显示分析内容 -->
    <div v-else class="analysis-content" v-html="content"></div>
  </div>
</template>

<script lang="ts" setup>
// ==================== Props ====================
const props = withDefaults(defineProps<{
  content: string
  isPaid: boolean
  showCountdown?: boolean
}>(), {
  showCountdown: false
})
</script>

<style lang="less" scoped>
// ==================== 专家分析样式 ====================
.plan-analysis {
  padding: 0.12rem 0.24rem;
  margin-bottom: 0.08rem;
  // min-height: 1.32rem;
  position: relative;
}

// ==================== 遮罩样式 ====================
.analysis-mask {
  position: relative;
  min-height: 1rem;
  .flex-center();
  padding: 0.16em;
}

.mask-content {
  position: relative;
  z-index: 1;
  text-align: center;
  .flex-col();
  align-items: center;
  gap: 0.08rem;
}

.mask-title {
  font-size: @font-base;
  color: var(--text-primary);
  .flex-row-center();
  gap: 0.04em;
  
  img {
    width: 0.16rem;
    height: 0.16rem;
  }
  
  .highlight {
    color: var(--status-warning);
    font-style: normal;
  }
}

.mask-subtitle {
  font-size: @font-sm;
  color: var(--text-secondary);
  margin: 0;
}

.mask-countdown {
  // 倒计时内容由插槽填充
  .flex-row-center();
  gap: 0.02rem;
  
  // 倒计时数字块样式
  :deep(.block) {
    display: inline-block;
    min-width: 0.24rem;
    height: 0.24rem;
    line-height: 0.24rem;
    color: #fff;
    font-size: @font-sm;
    text-align: center;
    background-color: var(--status-danger);
    border-radius: @radius-sm;
  }
  
  // 冒号样式
  :deep(.colon) {
    font-size: @font-sm;
    margin: 0 0.02rem;
    color: var(--status-danger);
  }
}

.blur-background {
  position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  z-index: 1;
  filter: blur(9px);
  font-size: @font-sm;
  line-height: 1.8;
  color: var(--text-muted);
  overflow: hidden;
  padding: 0.12rem;
}

// ==================== 分析内容样式 ====================
.analysis-content {
  font-size: @font-base;
  line-height: 1.8;
  color: var(--text-primary);
  word-wrap: break-word;
  
  // 内容区域的通用样式
  :deep(p) {
    margin: 0.08rem 0;
  }
  
  :deep(img) {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 0.08rem auto;
  }
  
  :deep(strong) {
    font-weight: 600;
    color: var(--text-primary);
  }
}
</style>
