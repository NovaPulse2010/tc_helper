<template>
  <div class="custom-nav-bg">
    <NavBar
      title="方案详情"
      :keep-background="true"
      :style="{
        background:
          'linear-gradient(180deg, #FFDFDC 0%, #FFFFFF 100%) !important',
        '--van-nav-bar-background-color':
          'linear-gradient(180deg, #FFDFDC 0%, #FFFFFF 100%)',
      }"
      :class="'custom-nav-bg'"
    >
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <!-- 加载状态 -->
    <div v-if="loading" class="flex-center container">
      <van-loading type="spinner" />
    </div>

    <!-- 内容区域 -->
    <div v-else class="plan-page">
      <!-- 专家信息卡片 -->
      <PlanExpertInfo
        v-if="detail.user"
        :user="detail.user"
        :accuracy="detail.accuracy"
        :is-author="isAuthor"
        :labels="detail.expertInfo?.labels"
      />

      <!-- 方案头部 + 比赛列表 -->
      <PlanHeader
        :title="detail.title || ''"
        :publish-time="dayjs(detail.cdt).format('YYYY-MM-DD HH:mm:ss')"
        :status="detail.status"
        :show-countdown="detail.status === 9"
        :has-time-left="countDownStatus"
      >
        <!-- 倒计时插槽 -->
        <template #countdown>
          <van-count-down :time="countTime" @finish="countDownStatus = false">
            <template #default="timeData">
              <span class="font-red binbold font-bj" v-if="timeData.days > 0">
                {{ timeData.days }}天
              </span>
              <span class="font-red colon binbold" v-if="timeData.days > 0"
                >:</span
              >
              <span class="font-red binbold font-bj">
                <span v-if="timeData.hours < 10">0</span>{{ timeData.hours }}
              </span>
              <span class="font-red colon binbold">:</span>
              <span class="font-red binbold font-bj">
                <span v-if="timeData.minutes < 10">0</span
                >{{ timeData.minutes }}
              </span>
              <span class="font-red colon binbold">:</span>
              <span class="font-red binbold font-bj">
                <span v-if="timeData.seconds < 10">0</span
                >{{ timeData.seconds }}
              </span>
            </template>
          </van-count-down>
        </template>

        <!-- 比赛列表 -->
        <PlanMatchList
          :matches="transformedMatches"
          :is-paid="true"
          :series-name="detail.seriesName"
          :match-start-time="detail.matchStartTime"
          @match-click="gotoDetail"
        />
      </PlanHeader>

      <!-- 专家分析 -->
      <PlanAnalysis
        :content="detail.content || ''"
        :is-paid="true"
        :show-countdown="countDownStatus"
      >
        <template #countdown>
          <van-count-down :time="countTime">
            <template #default="timeData">
              <span class="block binbold" v-if="timeData.days > 0">
                {{ timeData.days }}天
              </span>
              <span class="colon binbold" v-if="timeData.days > 0">:</span>
              <span class="block binbold">
                <span v-if="timeData.hours < 10">0</span>{{ timeData.hours }}
              </span>
              <span class="colon binbold">:</span>
              <span class="block binbold">
                <span v-if="timeData.minutes < 10">0</span
                >{{ timeData.minutes }}
              </span>
              <span class="colon binbold">:</span>
              <span class="block binbold">
                <span v-if="timeData.seconds < 10">0</span
                >{{ timeData.seconds }}
              </span>
            </template>
          </van-count-down>
        </template>
      </PlanAnalysis>
    </div>
  </div>
</template>

<script lang="ts" setup>
// ==================== Vue 核心导入 ====================
import { ref, computed, onMounted, watch, nextTick } from 'vue'

// ==================== 组件导入 ====================
import PlanExpertInfo from '~/components/plan/PlanExpertInfo.vue'
import PlanHeader from '~/components/plan/PlanHeader.vue'
import PlanMatchList from '~/components/plan/PlanMatchList.vue'
import PlanAnalysis from '~/components/plan/PlanAnalysis.vue'

// ==================== 工具函数导入 ====================
import {
  formatResultValue,
  shouldShowAllOptions,
  getPlayTypeName,
} from '~/utils/planDetail'

// ==================== 基础设置 ====================
const route = useRoute()
const router = useRouter()
const dayjs = useDayjs()
const { t } = useI18n()

const expertPlanId = ref(route.params.id)
const token = useCookie('token')
const userInfo = useCookie('userInfo') as any

useHead({
  title: '方案详情',
})

// ==================== 响应式数据 ====================
const detail = ref<any>({})
const loading = ref(true)
const countTime = ref(0)
const countDownStatus = ref(true)

// ==================== 计算属性 ====================
const isAuthor = computed(() => {
  return !!(
    token.value &&
    userInfo.value &&
    userInfo.value.userId === detail.value.userId
  )
})

// 转换后的比赛数据
const transformedMatches = computed(() => {
  if (!detail.value.matches) return []
  return transformMatchData(detail.value.matches)
})

// ==================== 数据转换函数 ====================
function transformMatchData(matches: any[]) {
  if (!matches || matches.length === 0) return []

  return matches.map((match) => {
    const bonusPlays = match.bonusPlays || []
    const recommendedPlays = match.recommendedPlays || []

    // 构建比赛信息
    const firstPlay = recommendedPlays[0] || bonusPlays[0] || {}
    // console.log('firstPlay', firstPlay.matchId)
    const matchInfo = {
      comp: firstPlay.comp || detail.value.seriesName || '',
      home: firstPlay.home || detail.value.homeName || '',
      away: firstPlay.away || detail.value.awayName || '',
      homeLogo: firstPlay.homeLogo || '',
      awayLogo: firstPlay.awayLogo || '',
      matchTime: firstPlay.matchTime || detail.value.matchStartTime || 0,
      isFollow: match.isFollow || false,
      matchId: firstPlay.matchId || '',
    }

    // 转换预测数据
    const predicts: any[] = []

    // 处理推荐玩法（使用原有逻辑）
    recommendedPlays.forEach((play: any) => {
      const playType = play.playType || ''
      const groupName = play.groupName || getPlayTypeName(playType)

      // 判断是否需要显示所有选项（胜平负、让球等需要显示完整选项）
      const showAll = shouldShowAllOptions(groupName, playType)

      let options: any[] = []

      if (showAll && playType === 'spf') {
        // 胜平负：显示完整的胜平负选项
        // 使用数组保证顺序：胜、平、负
        const fullOptions = [
          { key: '3', label: '胜' },
          { key: '1', label: '平' },
          { key: '0', label: '负' },
        ]

        // 获取用户选择的结果
        const userSelectedResults = new Map()
        play.results?.forEach((result: any) => {
          if (result.value) {
            // 根据 pickType 判断推荐级别：默认为3（末推）
            let recommendLevel = result.pickType ? 3 : 0
            if (result.pickType === 'first') {
              recommendLevel = 1 // 主推
            } else if (result.pickType === 'second') {
              recommendLevel = 2 // 次推
            }
            // 如果 pickType 存在但不是 first/second，保持为 3（末推）

            userSelectedResults.set(result.value, {
              recommendLevel,
              ...result,
            })
          }
        })

        // 按正确顺序生成选项列表
        fullOptions.forEach(({ key, label }) => {
          const userResult = userSelectedResults.get(key)
          const recommendLevel = userResult?.recommendLevel || 0

          options.push({
            id: `spf-${key}`,
            name: label,
            recommendLevel,
            isUserSelected: recommendLevel > 0, // 只有有推荐级别的才是用户选择的
            isHit: userResult?.status === 1,
            isMiss: userResult?.status === 0,
            odds: userResult?.odds || play.odds?.[key] || '',
          })
        })
      } else if (showAll && playType === 'rq') {
        // 让球：显示完整的让球胜平负选项
        // 使用数组保证顺序：胜、平、负
        const fullOptions = [
          { key: '3', label: '胜' },
          { key: '1', label: '平' },
          { key: '0', label: '负' },
        ]

        const userSelectedResults = new Map()
        play.results?.forEach((result: any) => {
          if (result.value?.includes(',')) {
            const [, resultKey] = result.value.split(',')

            // 根据 pickType 判断推荐级别：默认为3（末推）
            let recommendLevel = result.pickType ? 3 : 0
            if (result.pickType === 'first') {
              recommendLevel = 1 // 主推
            } else if (result.pickType === 'second') {
              recommendLevel = 2 // 次推
            }
            // 如果 pickType 存在但不是 first/second，保持为 3（末推）

            userSelectedResults.set(resultKey, {
              recommendLevel,
              ...result,
            })
          }
        })

        // 按正确顺序生成选项列表
        fullOptions.forEach(({ key, label }) => {
          const userResult = userSelectedResults.get(key)
          const recommendLevel = userResult?.recommendLevel || 0

          options.push({
            id: `rq-${key}`,
            name: label,
            recommendLevel,
            isUserSelected: recommendLevel > 0, // 只有有推荐级别的才是用户选择的
            isHit: userResult?.status === 1,
            isMiss: userResult?.status === 0,
            odds: userResult?.odds || play.odds?.[key] || '',
          })
        })
      } else {
        // 其他玩法：只显示用户选择的选项
        options =
          play.results?.map((result: any, index: number) => {
            // 根据 pickType 判断推荐级别：默认为3（末推）
            let recommendLevel = result.pickType ? 3 : 0
            if (result.pickType === 'first') {
              recommendLevel = 1 // 主推
            } else if (result.pickType === 'second') {
              recommendLevel = 2 // 次推
            }
            // 如果 pickType 存在但不是 first/second，保持为 3（末推）

            return {
              id: `rec-${index}`,
              name: formatResultValue(result.value || '', playType),
              recommendLevel,
              isUserSelected: recommendLevel > 0, // 有推荐级别就是用户选择的
              isHit: result.status === 1,
              isMiss: result.status === 0,
              odds: result.odds || '',
            }
          }) || []
      }

      if (options.length > 0) {
        // 提取让球数（仅让球玩法）
        let handicap = ''
        if (
          playType === 'rq' &&
          play.results?.length > 0 &&
          play.results[0].value
        ) {
          const parts = play.results[0].value.split(',')
          handicap = parts[0] // 如 "-1,3" -> "-1"
        }

        predicts.push({
          playType, // 玩法类型
          playTypeStatus: play.playTypeStatus, // 玩法状态：0-未中，1-中奖，9-未开奖
          handicap, // 让球数
          groupName,
          isBonusPlay: false,
          options,
        })
      }
    })

    // 处理附赠玩法
    bonusPlays.forEach((play: any) => {
      const playType = play.playType || ''

      const options =
        play.results?.map((result: any, index: number) => {
          // 附赠玩法也可能有 pickType，默认为3（末推）
          let recommendLevel = result.pickType ? 3 : 0
          if (result.pickType === 'first') {
            recommendLevel = 1
          } else if (result.pickType === 'second') {
            recommendLevel = 2
          }
          // 如果 pickType 存在但不是 first/second，保持为 3（末推）

          return {
            id: `bonus-${index}`,
            name: formatResultValue(result.value || '', playType),
            recommendLevel,
            isUserSelected: recommendLevel > 0,
            isHit: result.status === 1,
            isMiss: result.status === 0,
            odds: result.odds || '',
          }
        }) || []

      if (options.length > 0) {
        // 提取让球数（仅让球玩法）
        let handicap = ''
        if (
          playType === 'rq' &&
          play.results?.length > 0 &&
          play.results[0].value
        ) {
          const parts = play.results[0].value.split(',')
          handicap = parts[0] // 如 "-1,3" -> "-1"
        }

        predicts.push({
          playType, // 玩法类型
          playTypeStatus: play.playTypeStatus, // 玩法状态：0-未中，1-中奖，9-未开奖
          handicap, // 让球数
          groupName: play.groupName || getPlayTypeName(playType),
          isBonusPlay: true,
          options,
        })
      }
    })

    return {
      matchInfo,
      predicts,
      matchStatus: match.matchStatus, // 1-未开始，2-进行中，3-已结束
      matchPlanStatus: match.matchPlanStatus, // 0-已开未中，1-已开中奖，9-未开奖
      homeScore: match.homeScore, // 主队比分
      awayScore: match.awayScore || match.awatScore, // 客队比分（兼容拼写错误）
    }
  })
}

// ==================== 初始化数据 ====================
async function init() {
  const { result, status } = await useRequest.get(
    '/java/tc_plan_match_expert/getPlanDetails',
    { expertPlanId: expertPlanId.value }
  )

  if (status === 'success') {
    detail.value = result

    // 计算倒计时 - 直接使用接口返回的顶层 matchTime
    if (result.matchTime) {
      const now = new Date().getTime()
      const target = result.matchTime * 1000
      countTime.value = Math.max(0, target - now)
      console.log('countTime.value', target, now, target - now)
      // 只要方案未结算（status 为 9），就显示倒计时区块
      countDownStatus.value = result.status === 9
    } else {
      countDownStatus.value = false
    }

    loading.value = false
  }
}

// ==================== 跳转到比赛详情 ====================
function gotoDetail(match: any) {
  if (!match?.matchInfo) return

  const firstPlay = detail.value.matches?.[0]?.recommendedPlays?.[0]
  if (firstPlay?.matchId) {
    // router.push(`/detail/${firstPlay.matchId}`)
    router.push(
      `/detail/${firstPlay.matchId}?game_id=202&liveType=${
        match.isLive ? 1 : ''
      }`
    )
  }
}

// ==================== 生命周期 ====================
// 监听路由参数变化
watch(
  () => route.params.id,
  async (newId) => {
    if (newId) {
      expertPlanId.value = newId as string
      loading.value = true
      await init()
    }
  }
)

// 组件挂载时初始化
onMounted(async () => {
  await init()

  // 确保导航栏背景样式 - 只在当前页面生效
  nextTick(() => {
    const pageContainer = document.querySelector('.custom-nav-bg')
    if (pageContainer) {
      const navBar = pageContainer.querySelector('.van-nav-bar')
      if (navBar) {
        navBar.style.background =
          'linear-gradient(180deg, #FFDFDC 0%, #FFFFFF 100%)'
        navBar.style.setProperty(
          'background',
          'linear-gradient(180deg, #FFDFDC 0%, #FFFFFF 100%)',
          'important'
        )
      }
    }
  })
})
</script>

<style lang="less" scoped>
// ==================== 页面容器 ====================
.plan-page {
  min-height: 100vh;
  background: #fff;
  padding-bottom: 0.8rem; // 给底部购买栏留空间
}

.container {
  min-height: 100vh;
}

// ==================== 倒计时样式 ====================
.font-red {
  color: #dc3223;
}

.binbold {
  font-weight: 600;
}

.font-bj {
  display: inline-block;
  min-width: 0.16rem;
  height: 0.16rem;
  line-height: 0.16rem;
  text-align: center;
  background: #f6f6f6;
  border-radius: @radius-sm;
}

.colon {
  margin: 0 0.02rem;
}

.block {
  display: inline-block;
  min-width: 0.32rem;
  height: 0.36rem;
  line-height: 0.36rem;
  font-size: 0.22rem;
  text-align: center;
}
</style>
