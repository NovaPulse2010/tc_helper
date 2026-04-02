<template>
  <div class="plan-header bg-card">
    <!-- 标题 -->
    <h2 class="plan-title">{{ title }}</h2>

    <!-- 时间和状态信息行 -->
    <div class="plan-meta-row">
      <div class="publish-info">{{ publishTime }} 发布</div>
    </div>
    <div class="plan-status">
      <span v-if="status !== undefined" :class="['status-badge', statusClass]">
        {{ statusText }}
      </span>
    </div>

    <!-- 默认插槽：比赛列表等内容 -->
    <div class="plan-content">
      <slot></slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

// ==================== Props ====================
const props = withDefaults(
  defineProps<{
    title: string
    publishTime: string
    status?: number // 0=未命中, 1=已命中, 9=待开奖
    showCountdown?: boolean
    hasTimeLeft?: boolean
  }>(),
  {
    showCountdown: false,
    hasTimeLeft: false,
  }
)

// ==================== 状态文本和样式 ====================
const statusText = computed(() => {
  switch (props.status) {
    case 1:
      return '已开'
    case 0:
      return '已开'
    case 9:
      return '待开奖'
    default:
      return ''
  }
})

const statusClass = computed(() => {
  switch (props.status) {
    case 1:
      return 'status--success'
    case 0:
    case 9:
      return 'status--fail'
    default:
      return ''
  }
})
</script>

<style lang="less" scoped>
// ==================== 方案头部样式 ====================
.plan-header {
  padding: 0.12rem 0.14rem;
  margin-bottom: 0.08rem;
}

.plan-title {
  font-size: @font-md;
  font-weight: 600;
  color: #363636;
  margin: 0 0 0.12rem 0;
  line-height: 1.4;
}

.plan-meta-row {
  .flex-between();
  align-items: flex-start;
  gap: 0.08rem;
  color: var(--text-secondary);
}

.publish-info {
  font-size: @font-sm;
  color: var(--text-secondary);
  .flex-row();
  align-items: center;
  gap: 0.04em;
  flex-wrap: wrap;
}
.plan-status {
  .flex-between();
}

.status-badge {
  padding: 0.12rem 0.04em;
  border-radius: @radius-sm;
  font-size: @font-sm;
  line-height: 1.2;
  color: #dc3223;
}

.plan-content {
  border-radius: 0.1rem;
  border: 1px solid #f7f7f7;
}
</style>
