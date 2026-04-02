<template>
  <div class="expert-info-card bg-card">
    <div class="expert-main">
      <!-- 头像 -->
      <div class="expert-avatar">
        <img
          :src="user.avatar || 'https://img.pandascore.live/default/player.png'"
          :alt="user.name"
          @error="handleAvatarError"
        />
      </div>

      <!-- 信息 -->
      <div class="expert-details">
        <div class="expert-name-row">
          <span class="expert-name">{{ user.name }}</span>
          <!-- <span v-if="isAuthor" class="author-badge">作者</span> -->
          <div class="expert-labels" v-if="labels && labels.length > 0">
            <span
              v-for="(label, index) in labels"
              :key="index"
              class="label-tag"
            >
              {{ label }}
            </span>
          </div>
        </div>
        <!-- Labels 标签展示 -->

        <!-- <div class="expert-stats">
          <div class="stat-item">
            准确率<span class="stat-value">{{ formatAccuracy }}</span>%
          </div>
        </div> -->
        <div class="expert-intro">
          {{ user.description || '暂无简介' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

// ==================== 类型定义 ====================
interface UserInfo {
  avatar?: string
  name: string
  description?: string
  id?: number
}

// ==================== Props ====================
const props = defineProps<{
  user: UserInfo
  accuracy?: number
  isAuthor?: boolean
  labels?: string[]
}>()

const router = useRouter()
// ==================== 准确率格式化 ====================
const formatAccuracy = computed(() => {
  if (props.accuracy === undefined || props.accuracy === null) {
    return '0.0'
  }

  // 四舍五入到小数点后1位
  const rounded = Math.round(props.accuracy * 10) / 10
  return rounded.toFixed(1)
})

// ==================== 默认头像处理 ====================
const DEFAULT_AVATAR = 'https://img.pandascore.live/default/player.png'

function handleAvatarError(event: Event) {
  const img = event.target as HTMLImageElement
  img.src = DEFAULT_AVATAR
}
</script>

<style lang="less" scoped>
// ==================== 专家信息卡片样式 ====================
.expert-info-card {
  padding: 0.12rem 0.24rem 0;
  // margin-bottom: 0.08rem;
}

.expert-main {
  .flex-center();
  gap: 0.08rem;
}

.expert-avatar {
  flex-shrink: 0;
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--border-light);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.expert-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.09rem;
}

.expert-name-row {
  .flex-row();
  align-items: center;
  gap: 0.16em;
}

.expert-name {
  font-size: @font-base;
  font-weight: 600;
  color: var(--text-primary);
}

.author-badge {
  padding: 0.02rem 0.04em;
  background: var(--status-danger);
  color: var(--text-white);
  font-size: @font-xs;
  border-radius: @radius-sm;
  line-height: 1.2;
}

.expert-labels {
  .flex-row();
  flex-wrap: wrap;
  gap: 0.04rem;

  .label-tag {
    min-width: 0.42rem;
    height: 0.16rem;
    background-color: #fbdfdf;
    font-size: 0.1rem;
    font-weight: 500;
    color: var(--status-danger);
    line-height: 0.16rem;
    border-radius: 0.04rem;
    padding: 0 0.04rem;

    &:nth-child(2) {
      background: #edf2fc;
      color: #3f82ff;
    }
  }
}

.expert-intro {
  font-size: @font-sm;
  color: #969696;
  .text-ellipsis();
  // margin-top: 0.24rem;
}

.expert-stats {
  // margin-top: 0.08rem;
  // padding-top: 0.08rem;
}

.stat-item {
  font-size: @font-sm;
  color: var(--status-danger);

  .stat-value {
    font-size: @font-lg;
    font-weight: 600;
    margin: 0 0.02rem;
  }
}
</style>
