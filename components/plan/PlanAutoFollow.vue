<template>
  <div class="auto-follow-card bg-card">
    <div class="auto-follow-content">
      <div class="auto-follow-title">购买后自动关注比赛</div>
    
      <div class="auto-follow-description">
        <div class="description">
          开启后，购买本方案，会将方案相关比赛，加入至关注列表，赛事进程时时掌握。
        </div>
      </div>
    </div>
    <van-switch :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" />
  </div>
</template>

<script lang="ts" setup>
// ==================== Props & Emits ====================
defineProps<{
  modelValue: boolean
}>()

defineEmits<{
  'update:modelValue': [value: boolean]
}>()
</script>

<style lang="less" scoped>
// ==================== 自动关注样式 ====================
.auto-follow-card {
  padding: 0.12rem 0.24rem;
  margin-bottom: 0.08rem;
  .flex-row-center();
  gap: 0.08rem;
}

.auto-follow-title {
  font-size: @font-base;
  font-weight: 600;
  color: var(--text-primary);
}

.auto-follow-content {
  .flex-column(flex-start, flex-start);
  gap: 0.08rem;
}

.description {
  flex: 1;
  font-size: @font-sm;
  color: var(--text-secondary);
  line-height: 1.5;
}

// ==================== Switch 样式覆盖 ====================
:deep(.van-switch) {
  width: 0.5rem;
  font-size: 0.16rem;
  &--on {
    background: linear-gradient( 282deg, #2970FF 0%, #00ADFF 100%);
    .van-switch__node {
      border-color: var(--primary);
    }
    .van-switch__background {
      background-color: var(--primary);
    }
  }
}

</style>
