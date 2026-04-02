<template>
  <div class="expert_con">
    <div v-if="loading && plansList.length === 0" class="skeleton-list">
      <div
        class="sort_card skeleton-card flex-col"
        v-for="index in 3"
        :key="`skeleton-${index}`"
      >
        <div class="skeleton-content">
          <div class="skeleton-person flex-y-center">
            <van-skeleton-avatar size="46px" class="skeleton-avatar" />
            <div class="skeleton-info">
              <van-skeleton-paragraph :row="2" class="skeleton-text" />
            </div>
          </div>

          <van-skeleton-paragraph :row="2" class="skeleton-body" />

          <div class="skeleton-footer flex-x-between">
            <van-skeleton-paragraph :row="1" class="skeleton-time" />
            <van-skeleton-paragraph :row="1" class="skeleton-price" />
          </div>
        </div>
      </div>
    </div>

    <!-- 真实数据列表 -->
    <van-list
      v-show="!loading || plansList.length > 0"
      :loading="loading"
      :finished="finished"
      finished-text="没有更多了"
      loading-text="加载中"
      :immediate-check="immediateCheck"
      :offset="offset"
      @load="handleLoad"
    >
      <div
        class="sort_card flex-col"
        v-for="(item, index) in formattedPlansList"
        :key="index"
      >
        <!-- 中奖状态图标（右上角） -->
        <img
          v-if="item.planStatus === 0"
          src="https://file.jiezuscores.com/web/icon_no_mingzhong.svg"
          alt="未中奖"
          class="plan-status-badge"
        />
        <img
          v-else-if="item.planStatus === 1"
          src="https://file.jiezuscores.com/web/icon_mingzhong.svg"
          alt="已中奖"
          class="plan-status-badge"
        />
        <!-- planStatus === 9 (待出奖)不显示图标 -->
        <div class="card_content" @click="goToPlanDetail(item.expertPlanId)">
          <!-- 专家信息 -->
          <div class="prediction_person">
            <div class="person-info">
                <img
                  class="prediction_person_avater"
                  :src="
                    item.userAvatar ||
                    'https://img.pandascore.live/default/player.png'
                  "
                  alt=""
                />
              <div class="person-details">
                <div class="user_name">
                  <div class="flex-center">
                    <p class="name">{{ item.userName || '专家' }}</p>
                    <!-- 排名徽章：根据 rank 显示对应的金银铜牌 -->
                    <img
                      v-if="item.rank === 1"
                      src="https://file.jiezuscores.com/web/tag_gold.svg"
                      class="rank-tag"
                      alt="金牌"
                    />
                    <img
                      v-else-if="item.rank === 2"
                      src="https://file.jiezuscores.com/web/tag_silver.svg"
                      class="rank-tag"
                      alt="银牌"
                    />
                    <img
                      v-else-if="item.rank === 3"
                      src="https://file.jiezuscores.com/web/tag_copper.svg"
                      class="rank-tag"
                      alt="铜牌"
                    />
                  </div>
                  <div class="flex-center">
                    <p
                      v-for="value in item.labels"
                      :key="value"
                      class="prediction_person_win"
                    >
                      {{ value }}
                    </p>
                  </div>
                </div>
                <!-- <span class="user_desc">
                  {{ item.userDescription || '' }}
                </span> -->
              </div>
              <span class="badge--red" v-if="item.newPlanCount">
                {{ item.newPlanCount }}
              </span>
            </div>
            <div class="prediction_person_win_rate">
              <div class="rate_content">
                <!-- 值小于0时 不显示 -->
                <div class="rate_row" v-if="item.accuracy >= 60">
                  <span class="rate_num">{{ item.accuracy || '0.0' }}</span>
                  <span class="rate_percent">%</span>
                </div>
              </div>
              <div class="rate_desc">{{ item.hotContent || '' }}</div>
            </div>
            <!-- <div v-show="item.isWin === 1" class="win_tag">
              中奖
            </div> -->
          </div>

          <!-- 预测内容 -->
          <div class="prediction_content">{{ item.title }}</div>

          <!-- 比赛信息区域 -->
          <div class="time_team">
            <!-- 多场比赛展示区域（支持展开更多） -->
            <div
              class="matches_container"
              :class="{
                matches_collapsed: enableMultiMatches && hasMoreMatches(item),
              }"
            >
              <!-- 使用插槽让父组件自定义比赛展示 -->
              <slot
                name="match-item"
                v-for="(match, matchIndex) in getDisplayMatches(item)"
                :match="match"
                :item="item"
                :index="matchIndex"
              >
                <!-- 默认的单场比赛展示 -->
                <div class="match_teams flex-center">
                  {{ formatTime(match.matchTime) }} {{ match.home || '' }}VS{{
                    match.away || ''
                  }}
                </div>
              </slot>

              <!-- 展开更多按钮（浮在列表上方） -->
              <div
                v-if="enableMultiMatches && hasMoreMatches(item)"
                class="matches_expand_btn"
                @click.stop="toggleShowAllMatches(item.expertPlanId)"
              >
                <span>还有{{ getRemainingCount(item) }} 场比赛</span>
                <img
                  src="https://file.jiezuscores.com/web/icon_more_thin.svg"
                  alt=""
                  class="arrow_icon"
                />
              </div>
            </div>

            <!-- 收起按钮（展开后显示） -->
            <div
              v-if="
                enableMultiMatches &&
                isExpanded(item.expertPlanId) &&
                item.matches &&
                item.matches.length > defaultDisplayCount
              "
              class="matches_collapse_btn"
              @click.stop="toggleShowAllMatches(item.expertPlanId)"
            >
              <span>收起</span>
              <img
                src="https://file.jiezuscores.com/web/icon_more_thin.svg"
                alt=""
                class="arrow_icon arrow_up"
              />
            </div>
          </div>

          <!-- 价格和发布时间信息 -->
          <div class="prediction_result">
            <div class="prediction_result_time">
              {{ getMatchDisplayText(item) }}
            </div>
           
          </div>
        </div>
      </div>

      <!-- 空数据状态 -->
      <template #finished>
        <!-- <div v-if="plansList.length === 0" class="empty">
          <div class="empty_icon">
            <img src="https://file.jiezubifen.com/icon/UI_mine_follow_bg1.png" alt="" />
          </div>
          <div class="text">暂无数据</div>
        </div> -->
        <EmptyState v-if="plansList.length === 0">
          <template #icon>
            <img
              src="https://file.jiezuscores.com/web/state_empty_scheme.svg"
              alt=""
            />
          </template>
        </EmptyState>
        <div v-else>没有更多了</div>
      </template>
    </van-list>
  </div>
</template>

<script lang="ts" setup>
import EmptyState from '@/components/EmptyState.vue'

// Props
const props = defineProps<{
  plansList: any[]
  loading: boolean
  finished: boolean
  enableMultiMatches?: boolean
  immediateCheck?: boolean
  offset?: number
  defaultDisplayCount?: number
}>()

// Emits
const emit = defineEmits<{
  load: []
  'plan-click': [expertPlanId: string | number]
}>()

// 响应式数据
const expandedPlans = ref<Record<string, boolean>>({})

/**
 * 计算属性：将父组件传入的数据结构映射为组件内部所需格式
 * 支持两种数据结构：
 * 1. 嵌套结构：{ expert: {...}, user: {...}, detailExperts: [...], accuracy: "80.0" }
 * 2. 扁平结构：{ id, title, avatar, name, detailExperts: [...], accuracyStr: "80.0" }
 */
const formattedPlansList = computed(() => {
  const formatted = props.plansList
    .map((item) => {
      try {
        // 判断数据结构类型
        const isNestedStructure = !!item.expert

        if (isNestedStructure) {
          // 嵌套结构：从 expert/user 对象中提取
          return {
            expertPlanId: item.expert.id || item.expert.planNo,
            userId: item.expert.userId || 0,
            title: item.expert.title || '',
            content: item.expert.content || '',
            publishTime: item.expert.cdt
              ? new Date(item.expert.cdt).getTime() / 1000
              : Date.now() / 1000,
            amount: item.expert.amount || '0',
            status: item.expert.status ?? 0,
            matches: Array.isArray(item.detailExperts)
              ? item.detailExperts
              : [],
            matchStartTime:
              item.detailExperts && item.detailExperts.length > 0
                ? item.detailExperts[0].matchTime
                : item.expert.cdt
                ? new Date(item.expert.cdt).getTime() / 1000
                : Date.now() / 1000,
            userAvatar: item.user?.avatar || '',
            userName: item.user?.name || '专家',
            userDescription: item.user?.description || '',
            continuousNum: item.continuousNum || 0,
            accuracy: item.accuracy || item.expertInfo?.planAccuracy || '0.0',
            payType: 'GOLD',
            gold: item.expert.amount || '0',
            buyCount: item.buyCount || 0,
            freePass: item.expert.freePass,
            tcType: item.expert.tcType,
            buyUserName: '',
            buyUserAvatar: [],
            firstPayPlans: false,
            lostFefund: false,
            isWin: item.expert.status,
            planStatus: item.planStatus ?? 9, // 中奖状态：0 未中奖，1 已中奖，9 待出奖（嵌套结构中在顶层）
            labels: item.expertInfo?.labels,
            rank: item.expertInfo?.rank,
            hotContent: item.expert.hotContent
          }
        } else {
          // 扁平结构：直接从顶层提取
          
          return {
            expertPlanId: item.id || item.planNo,
            userId: item.userId || 0,
            title: item.title || '',
            content: item.content || '',
            publishTime: item.cdt
              ? new Date(item.cdt).getTime() / 1000
              : Date.now() / 1000,
            amount: item.amount || '0',
            status: item.status ?? 0,
            matches: Array.isArray(item.detailExperts)
              ? item.detailExperts
              : [],
            matchStartTime:
              item.detailExperts && item.detailExperts.length > 0
                ? item.detailExperts[0].matchTime
                : item.cdt
                ? new Date(item.cdt).getTime() / 1000
                : Date.now() / 1000,
            userAvatar: item.avatar || '',
            userName: item.name || '专家',
            userDescription: item.description || '',
            continuousNum: item.continuousNum || 0,
            payType: 'GOLD',
            gold: item.amount || '0',
            buyCount: item.buyCount || 0,
            freePass: item.freePass,
            tcType: item.tcType,
            buyUserName: '',
            buyUserAvatar: [],
            firstPayPlans: false,
            lostFefund: false,
            isWin: item.status,
            planStatus: item.planStatus ?? 9, // 中奖状态：0 未中奖，1 已中奖，9 待出奖
            hotContent: item.expertInfo?.hotContent,
            labels: item.expertInfo?.labels,
            accuracy: item.expertInfo?.planAccuracy,
            rank: item.expertInfo?.rank,
            newPlanCount: item.newPlanCount || 0,
          }
        }
      } catch (error) {
        console.error('[ExpertPlansList] 数据映射失败:', error, item)
        return null
      }
    })
    .filter(Boolean) // 过滤掉失败的映射

  return formatted
})

const defaultDisplayCount = computed(() => props.defaultDisplayCount || 2)
const getPlayTypeName = (playType: string) => {
  const playTypeMap: Record<string, string> = {
    spf: '胜平负',
    rq: '让球',
    bf: '比分',
    jq: '进球',
    bqc: '半全场',
  }
  return playTypeMap[playType] || ''
}

const getMatchDisplayText = (item: any) => {
  if (item.tcType == 22) {
    const matchCount = (item.matches && item.matches.length) || 0

    // 如果没有比赛数据，返回 freePass
    if (matchCount === 0) {
      return item.freePass || ''
    }

    if (matchCount === 1 && item.matches[0]) {
      return `竞足 ${getPlayTypeName(item.matches[0].playType)}`
    } else {
      return `竞足 ${matchCount}串1`
    }
  } else {
    return item.freePass || ''
  }
}

// 通知父组件处理方案点击
const goToPlanDetail = (expertPlanId: string | number) => {
  emit('plan-click', expertPlanId)
}

const handleLoad = () => {
  emit('load')
}

const formatTime = (timestamp: number) => {
  if (!timestamp) return ''
  const date = new Date(timestamp * 1000)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}/${day} ${hours}:${minutes}`
}

const getCurrencyIcon = (payType: string) => {
  return 'https://file.jiezubifen.com/new_icon/icon_zuanshi.svg'
}

const hasMoreMatches = (item: any) => {
  if (
    !props.enableMultiMatches ||
    !item.matches ||
    !Array.isArray(item.matches)
  ) {
    return false
  }
  return (
    !expandedPlans.value[item.expertPlanId] &&
    item.matches.length > defaultDisplayCount.value
  )
}

const getDisplayMatches = (item: any) => {
  if (
    !props.enableMultiMatches ||
    !item.matches ||
    !Array.isArray(item.matches)
  ) {
    return item.matches && Array.isArray(item.matches) ? item.matches : []
  }

  if (expandedPlans.value[item.expertPlanId]) {
    return item.matches
  }

  return item.matches.slice(0, defaultDisplayCount.value)
}

const getRemainingCount = (item: any) => {
  if (!item.matches || !Array.isArray(item.matches)) {
    return 0
  }
  return item.matches.length - defaultDisplayCount.value
}

const toggleShowAllMatches = (planId: string | number) => {
  expandedPlans.value[planId] = !expandedPlans.value[planId]
}

const isExpanded = (planId: string | number) => {
  return !!expandedPlans.value[planId]
}
</script>

<style lang="less" scoped>
.expert_con {
  padding: 0 0.15rem;

  .sort_card {
    position: relative; // 为绝对定位的徽章提供参考
    margin-bottom: 0.06rem;
    padding: 0.06rem 0.12rem;
    border-radius: 0.08rem;
    background: #fff;

    // 中奖状态徽章（右上角）
    .plan-status-badge {
      position: absolute;
      top: auto;
      right: 0.16rem;
      bottom: 0.4rem;
      width: 0.48rem;
      height: 0.48rem;
      z-index: 1;
    }

    .card_content {
      position: relative;

      .win_tag {
        position: absolute;
        top: 0.6rem;
        right: 0.04rem;
        font-size: 0.14rem;
        color: #DC3223;
        border-radius: 0.04rem;
        padding: 0 0.04rem;
      }
    }

    .prediction_content {
      padding: 0.06rem 0;
      font-size: 0.14rem;
      font-weight: 500;
      color: #212121;
      line-height: 0.22rem;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      white-space: normal;
    }

    .time_team {
      color: #585858;
        display: flex;
        flex-direction: column;
        font-size: .12rem;

      .matches_container {
        display: flex;
        flex-direction: column;
        gap: .04rem;

        &.matches_collapsed {
          max-height: 0.7rem;
          overflow: hidden;
        }

        .match_teams {
          justify-content: flex-start;
          padding: 0 0.07rem;
          height: 0.28rem;
          line-height: 0.28rem;
          border-radius: 0.04rem;
          background: #F8F8F8;
          .text-ellipsis();
          font-size: 0.12rem;
          color: #969696;
        }

        .matches_expand_btn {
          position: absolute;
          bottom: 0.06rem;
          left: 0;
          right: 0;
          .flex-center();
          height: 0.28rem;
          // background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, var(--bg-card) 100%);
          color: var(--primary);
          font-size: 0.12rem;

          .arrow_icon {
            width: 0.24rem;
            height: 0.24rem;
            margin-left: 0.04rem;
          }
        }
      }

      .matches_collapse_btn {
        position: absolute;
        bottom: 0.06rem;
        left: 0;
        right: 0;
        .flex-center();
        padding: 0.08rem 0 0;
        color: var(--color-primary);
        font-size: 0.12rem;

        .arrow_icon {
          width: 0.24rem;
          height: 0.24rem;
          margin-left: 0.04rem;

          &.arrow_up {
            transform: rotate(180deg);
          }
        }
      }
    }

    .prediction_result {
      .flex-between();
      font-size: 0.12rem;
      padding: 0.1rem 0 0;

      .prediction_result_time {
        color: var(--text-muted);
      }

     
    }

    .prediction_person {
      .flex-between();
      width: 100%;
      font-size: 0.14rem;
      font-weight: 500;
      // line-height: 0.2rem;

      .person-info {
        .flex-row-center();
        position: relative;
        .badge--red {
          width: 0.12rem;
          height: 0.12rem;
          .absolute(0, auto, auto, 0.3rem);
          font-size: 0.08rem;
          color: #fff;
          line-height: 0.12rem;
          text-align: center;
          border-radius: 50%;
          background: #DC3223;
        }
      }

      .person-details {
        .flex-col();
      }

      .user_name {
        .flex-column(flex-start, start);
        color: var(--text-primary);
        gap: 0.04rem;
        .name {
          font-size: 0.14rem;
          // line-height: 0.16rem;
        }
      }

      .rank-tag {
        width: 0.72rem;
        height: 0.16rem;
        margin-left: 0.04rem;
      }

      .user_desc {
        width: 1.6rem;
        font-size: 0.12rem;
        font-weight: 500;
        color: var(--text-secondary);
        .text-ellipsis();
      }

      .prediction_person_avater {
        width: 0.4rem;
        height: 0.4rem;
        margin-right: 0.08rem;
        border-radius: 100%;
        padding: 0.003rem;
      }

      .prediction_person_win {
        // .flex-row-center();
        min-width: 0.42rem;
        height: 0.16rem;
        background-color: #fbdfdf;
        font-size: 0.1rem;
        font-weight: 500;
        color: #DC3223;
        line-height: 0.16rem;
        border-radius: 0.04rem;
        padding: 0 0.04rem;
        text-align: center;
        margin-right: 0.04rem;
        &:nth-child(2) {
          background: #edf2fc;
          color: #3f82ff;
        }
      }

      .prediction_person_win_rate {
        .flex-column(center, end);
        color: #DC3223;

        .rate_content {
          position: relative;
          display: inline-block;
        }

        .rate_row {
          .flex-row();
          align-items: baseline;

          .rate_num {
            font-size: 0.22rem;
            font-weight: 500;
            line-height: 1;
          }

          .rate_percent {
            font-size: 0.12rem;
            font-weight: 500;
            margin-left: 0.01rem;
          }
        }

        .rate_desc {
          font-size: 0.11rem;
          text-align: center;
        }
      }
    }
  }

  .empty {
    margin-top: 0.2rem !important;
    text-align: center;
    padding: 0.32rem 0;
  }

  .empty_icon {
    margin-bottom: 0.12rem;
  }

  .empty_icon img {
    width: 1rem;
    height: 1rem;
  }

  .text {
    font-size: 0.14rem;
    color: var(--text-secondary);
  }

  .skeleton-list {
    .skeleton-card {
      margin-bottom: 0.12rem;
      padding: 0.12rem;
      border-radius: 0.08rem;
      background: var(--bg-card);
    }

    .skeleton-content {
      padding: 0.05rem 0;
    }

    .skeleton-person {
      .flex-row-center();
      margin-bottom: 0.12rem;

      .skeleton-avatar {
        margin-right: 0.12rem;
      }

      .skeleton-info {
        flex: 1;
        :deep(.van-skeleton-paragraph__item) {
          height: 0.14rem;
          margin-bottom: 0.08rem;
        }
      }
    }

    .skeleton-body {
      margin-bottom: 0.12rem;
      :deep(.van-skeleton-paragraph__item) {
        height: 0.14rem;
        margin-bottom: 0.08rem;
        &:last-child {
          width: 60%;
        }
      }
    }

    .skeleton-footer {
      .flex-between();

      .skeleton-time {
        width: 1rem;
        :deep(.van-skeleton-paragraph__item) {
          height: 0.12rem;
          margin-bottom: 0;
        }
      }

      .skeleton-price {
        width: 0.6rem;
        :deep(.van-skeleton-paragraph__item) {
          height: 0.12rem;
          margin-bottom: 0;
        }
      }
    }
  }
}
</style>