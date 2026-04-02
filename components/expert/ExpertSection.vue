<template>
  <div
    :class="[
      'experts-card',
      'rounded',
      variant === 'expert' ? 'experts-card--expert' : '',
    ]"
  >
    <!-- Tab 栏 + 更多箭头 -->
    <div class="experts-header">
      <div class="tabs-wrapper">
        <span
          v-for="(tab, idx) in expertTabs"
          :key="idx"
          :class="['tab', { 'tab--active': activeTab === idx }]"
          @click="handleTabClick(idx)"
        >
          {{ tab }}
        </span>
      </div>
      <NuxtLink :to="`/expert/pool?tab=${activeTab}`" class="more-arrow">
        <van-icon name="arrow" color="#ccc" size="0.16rem" />
      </NuxtLink>
    </div>

    <!-- 专家列表（3x2） -->
    <Transition name="fade" mode="out-in">
      <!-- 加载中骨架屏 -->
      <div v-if="pending" key="loading" class="experts-grid">
        <div
          v-for="i in skeletonCount"
          :key="`sk-${i}`"
          class="expert-item expert-item--skeleton"
        >
          <div class="expert-avatar-skeleton"></div>
          <div class="expert-name-skeleton"></div>
          <div class="expert-streak-skeleton"></div>
        </div>
      </div>

      <!-- 专家数据 -->
      <div v-else key="ready" class="experts-grid">
        <NuxtLink
          v-for="(expert, idx) in displayExperts"
          :key="idx"
          :to="`/expert/info/${expert.userId}`"
          class="expert-item"
        >
          <div class="expert-avatar-wrapper">
            <img
              :src="expert.userAvatar"
              :alt="expert.userName"
              class="expert-avatar"
              @error="handleAvatarError"
            />
            <!-- 排名徽章：仅在命中Tab下，前三名显示金银铜牌 -->
            <img
              v-if="activeTab === 0 && idx === 0"
              src="https://file.jiezuscores.com/web/jin.svg"
              class="rank-badge"
              alt="金牌"
            />
            <img
              v-else-if="activeTab === 0 && idx === 1"
              src="https://file.jiezuscores.com/web/yin.svg"
              class="rank-badge"
              alt="银牌"
            />
            <img
              v-else-if="activeTab === 0 && idx === 2"
              src="https://file.jiezuscores.com/web/tong.svg"
              class="rank-badge"
              alt="铜牌"
            />
            <!-- 角标数字 -->
            <span class="expert-badge badge--red" v-if="expert.newPlanCount">
              {{ expert.newPlanCount }}
            </span>
          </div>
          <span class="expert-name">{{ expert.userName }}</span>
          <span class="expert-streak">
            <template v-if="activeTab === 0">
              <!-- 命中tab → 显示 hotContent -->
              <span class="streak-num streak-num--wide">
                {{ expert.hotContent }}
              </span>
            </template>
            <template v-else-if="activeTab === 1">
              <!-- 连红tab → 显示连红数 -->
              <span class="streak-num streak-num--wide">
                历史{{ expert.continuousNum || 0 }}连红
              </span>
            </template>
          </span>
        </NuxtLink>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted } from 'vue'

// ==================== 类型定义 ====================
interface Expert {
  userId: string | number
  userName: string
  userAvatar: string
  badgeNum?: number
  accuracyStr?: number
  continuousNum?: number
  totalAccuracy?: number
  hotContent?: string
  accuracy?: number
  newPlanCount?: number
}

// ==================== Props ====================
const props = withDefaults(
  defineProps<{
    variant?: 'home' | 'expert' // home=3x2(6个), expert=1x5(5个)
    initialData?: Expert[]
    initialTab?: number
  }>(),
  {
    variant: 'home',
  }
)

// ==================== 常量 ====================
const DEFAULT_AVATAR = 'https://img.pandascore.live/default/player.png'

// 根据variant动态设置Tab选项
// home: 只显示 命中、连红
// expert: 显示全部 命中、连红
const expertTabs = computed(() => {
  return props.variant === 'home' ? ['命中', '连红'] : ['命中', '连红']
})

// ==================== 响应式数据 ====================
const activeTab = ref(props.initialTab ?? 0)
const experts = ref<Expert[]>(props.initialData || [])
const pending = ref(!props.initialData)

// 显示的专家列表
// home: 3x2=6个, expert: 1x6=6个
const displayExperts = computed(() => {
  const count = props.variant === 'home' ? 6 : 6
  return experts.value.slice(0, count)
})

// 骨架屏数量
const skeletonCount = computed(() => {
  return props.variant === 'home' ? 6 : 6
})

// ==================== 数据获取 ====================
// Tab 索引到 API type 参数的映射
// 0: 命中 → type: 3
// 1: 连红 → type: 2
const getApiType = (tabIndex: number): number => {
  const typeMap: Record<number, number> = {
    0: 3, // 命中
    1: 2, // 连红
  }
  return typeMap[tabIndex] ?? 3
}

async function fetchExperts() {
  pending.value = true

  const { result, status } = await useRequest.get(
    '/java/expert_plan/expertLibrary',
    {
      pageIndex: 0,
      type: getApiType(activeTab.value), // 使用映射后的 type
    }
  )

  if (status === 'success') {
    const records = result?.records || []
    experts.value = records.slice(0, 6) // 首页显示6个专家（3x2网格）
  } else {
    console.warn('[专家推荐] 请求失败:', status)
    experts.value = []
  }

  pending.value = false
}

// 如果没有初始数据，自己获取
onMounted(() => {
  if (!props.initialData) {
    fetchExperts()
  }
})

// ==================== Tab 切换 ====================
async function handleTabClick(idx: number) {
  if (activeTab.value === idx) return

  activeTab.value = idx
  await fetchExperts()
}

// ==================== 头像加载失败处理 ====================
function handleAvatarError(event: Event) {
  const img = event.target as HTMLImageElement
  img.src = DEFAULT_AVATAR
}
</script>

<style lang="less" scoped>
// ==================== 专家推荐区样式 ====================
.experts-card {
  flex: 1;
  padding: 0.1rem 0;
  background: linear-gradient(180deg, #fff6e1 0%, #ffffff 45.19%);
}

.experts-header {
  .flex-between();
  margin-bottom: 0.1rem;
  padding-left: 0.1rem;
}

.tabs-wrapper {
  .flex-row();
  gap: 0.04rem;
}

.tab {
  width: 0.42rem;
  height: 0.22rem;
  line-height: 0.22rem;
  text-align: center;
  font-size: @font-sm;
  color: #9b968c;
  border-radius: @radius-sm;
  transition: all 0.2s;
  background: var(--bg-card);

  &--active {
    color: var(--status-win);
    font-weight: 500;
  }
}

.more-arrow {
  .flex-center();
  width: 0.24rem;
  height: 0.24rem;
}

// ==================== 专家网格 ====================
// 默认：首页 3x2 网格 - 占满宽度，左右留 padding
.experts-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.08rem 0;
  padding: 0 0.1rem;
  width: 100%;
  box-sizing: border-box;
}

// 专家页：1行5列
.experts-card--expert .experts-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.08rem 0;
  padding: 0;
  .expert-name {
    max-width: 0.5rem;
  }
  // display: flex;
  // flex-direction: row;
  // justify-content: space-between;
  // gap: 0;
  // padding: 0 0.1rem;
}

.expert-item {
  .flex-column(center, center);
}

.expert-avatar-wrapper {
  position: relative;
  width: 0.4rem;
  height: 0.4rem;
}

.expert-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-light);
}

.expert-badge {
  .absolute(auto, 0, 0, auto);
  z-index: 2;
  min-width: 0.12rem;
  height: 0.12rem;
  border-radius: 50%;
  font-size: 0.08rem;
  color: var(--text-white);
  .flex-center();

  &.badge--red {
    background: #DC3223;
  }
}

.rank-badge {
  .absolute(-0.04rem, auto, auto, 0);
  width: 0.41rem;
  height: 0.44rem;
  z-index: 2;
}

.expert-name {
  font-size: @font-sm;
  color: var(--text-primary);
  max-width: 0.7rem;
  padding: 0.06rem 0;
  .text-ellipsis();
}

.expert-streak {
  .flex-row-center();
  text-align: center;
  font-size: @font-xs;
  color: #DC3223;
  .streak-num {
    width: 0.52rem;
    .text-ellipsis();
  }
}

// ==================== 骨架屏样式 ====================
.expert-item--skeleton {
  .flex-col();
  align-items: center;
}

.expert-avatar-skeleton,
.expert-name-skeleton,
.expert-streak-skeleton {
  background: linear-gradient(90deg, #f2f2f2 25%, #e6e6e6 50%, #f2f2f2 75%);
    background-size: 200% 100%;
    animation: skeleton-shimmer 1.5s ease-in-out infinite;
}

.expert-avatar-skeleton {
  width: 0.52rem;
  height: 0.52rem;
  border-radius: 50%;
  margin-bottom: 0.06rem;
}

.expert-name-skeleton {
  width: 0.5rem;
  height: 0.13rem;
  border-radius: @radius-sm;
  margin-bottom: 0.04rem;
}

.expert-streak-skeleton {
  width: 0.4rem;
  height: 0.11rem;
  border-radius: @radius-sm;
}

// ==================== 动画 ====================
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
