<template>
  <van-loading
    type="spinner"
    color="#DC3223"
    :class="[
      'loading',
      'flex-center',
      createPlanState ? 'loading_createplan' : '',
    ]"
    v-if="loading || createPlanState.loading"
  >
    {{ createPlanState.loading ? createPlanState.text : '加载中...' }}
  </van-loading>

  <div class="tactical-board-container">
    <NavBar :title="$t('战术板')" v-if="isQuery">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <!-- 添加banner图，图片懒加载 -->
    <van-swipe
      :class="{ query_banner: isQuery }"
      v-if="bannersImages.length && !showMoreOptions"
      :autoplay="3000"
      lazy-render
      :show-indicators="false"
    >
      <van-swipe-item v-for="(item, index) in bannersImages" :key="index">
        <img
          :src="(item as any)?.imageUrl"
          alt="轮播图"
          @click="handleBannerClick(item)"
        />
      </van-swipe-item>
    </van-swipe>

    <!-- 主内容区域 - 根据showMoreOptions状态显示不同内容 -->
    <div
      :class="{ 'main-content': bannersImages.length }"
      v-if="!showMoreOptions"
    >
      <!-- 页面头部 -->
      <div class="tactical-board-header">
        <div class="header-tabs">
          <div
            class="tab-item"
            :class="{ active: currentTab === 'jz' }"
            @click="switchTab('jz')"
          >
            竞足
          </div>
          <div
            class="tab-item"
            :class="{ active: currentTab === 'r9' }"
            @click="switchTab('r9')"
          >
            任9
          </div>
          <div
            class="tab-item"
            :class="{ active: currentTab === '14c' }"
            @click="switchTab('14c')"
          >
            14场
          </div>
        </div>

        <van-button
          plain
          type="primary"
          class="history-btn"
          @click="viewHistory"
        >
          我的方案
        </van-button>
      </div>

      <!-- 内容区 - 根据当前标签页类型展示不同的分组数据 -->
      <div class="content-area">
        <!-- 竞足模式 - 按日期分组 -->
        <div v-if="currentTab === 'jz'">
          <div class="no-data" v-if="loading || matchData.length == 0">
            <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
            <span class="no-data-text">{{
              loading ? '' : '官方足彩无可售期'
            }}</span>
          </div>
          <div v-else v-for="dateGroup in matchData" :key="dateGroup.date">
            <div class="date-header" @click="toggleDateGroup(dateGroup.date)">
              <div class="date-title">
                <span>{{ dateGroup.date }}</span>
              </div>
              <van-icon
                name="arrow-down"
                color="#a8a8a8"
                :rotate="expandedDates[dateGroup.date] ? 180 : 0"
              />
            </div>
            <div class="date-content" v-show="expandedDates[dateGroup.date]">
              <div
                class="match-item"
                v-for="match in dateGroup.matches"
                :key="match.matchId"
              >
                <div class="match-left">
                  <div class="match-left-top">
                    <div class="match-league">{{ match.comp }}</div>
                    <div class="match-time">
                      {{ formatMatchTime(match.matchTime) }}
                    </div>
                  </div>
                  <div class="match-left-bot">{{ match.matchNum }}</div>
                </div>

                <div class="match-center">
                  <div class="match-teams">
                    <div class="team-name team-name-home">
                      {{ match.home }}
                    </div>
                    <div class="vs"></div>
                    <div class="team-name team-name-away">
                      {{ match.away }}
                    </div>
                  </div>
                  <div class="odds-section">
                    <div class="odds-row">
                      <div class="odds-label-tag odds-label-tag-top">0</div>
                      <div
                        class="odds-row-grid"
                        :class="{
                          'single-select-border': match.spfSingle,
                        }"
                      >
                        <!-- 赔率为空时背景色是灰色，不可点击 -->
                        <div
                          :class="[
                            'odds-item',
                            {
                              'odds-item-disabled':
                                getSpfOdds(match.spf, 0) === '--',
                            },
                            { selected: match.selectedOdds?.includes('win') },
                          ]"
                          @click="toggleOddsSelection(match, 'win')"
                        >
                          <div class="odds-label">胜</div>
                          <div class="odds-value">
                            {{ getSpfOdds(match.spf, 0) || '--' }}
                          </div>
                        </div>
                        <div
                          :class="[
                            'odds-item',
                            {
                              'odds-item-disabled':
                                getSpfOdds(match.spf, 1) === '--',
                            },
                            { selected: match.selectedOdds?.includes('draw') },
                          ]"
                          @click="toggleOddsSelection(match, 'draw')"
                        >
                          <div class="odds-label">平</div>
                          <div class="odds-value">
                            {{ getSpfOdds(match.spf, 1) || '--' }}
                          </div>
                        </div>
                        <div
                          :class="[
                            'odds-item',
                            {
                              'odds-item-disabled':
                                getSpfOdds(match.spf, 2) === '--',
                            },
                            { selected: match.selectedOdds?.includes('lose') },
                          ]"
                          @click="toggleOddsSelection(match, 'lose')"
                        >
                          <div class="odds-label">负</div>
                          <div class="odds-value">
                            {{ getSpfOdds(match.spf, 2) || '--' }}
                          </div>
                        </div>
                        <div v-if="match.spfSingle" class="single-select-badge">
                          <img
                            src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                            alt=""
                          />
                        </div>
                      </div>
                      <!-- <div v-if="match.spfSingle" class="single-select-badge">
                        <img
                          src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                          alt=""
                        />
                      </div> -->
                    </div>
                    <div class="odds-row" v-if="match.rq">
                      <div class="odds-label-tag odds-label-tag-bot">
                        {{ getHandicap(match.rq) }}
                      </div>
                      <div
                        class="odds-row-grid"
                        :class="{
                          'single-select-border': match.rqSingle,
                        }"
                      >
                        <div
                          :class="[
                            'odds-item',
                            {
                              'odds-item-disabled':
                                getRqOdds(match.rq, 0) === '--',
                            },
                            { selected: match.selectedOdds?.includes('win-1') },
                          ]"
                          @click="toggleOddsSelection(match, 'win-1')"
                        >
                          <div class="odds-label">胜</div>
                          <div class="odds-value">
                            {{ getRqOdds(match.rq, 0) || '--' }}
                          </div>
                        </div>
                        <div
                          :class="[
                            'odds-item',
                            {
                              'odds-item-disabled':
                                getRqOdds(match.rq, 1) === '--',
                            },
                            {
                              selected: match.selectedOdds?.includes('draw-1'),
                            },
                          ]"
                          @click="toggleOddsSelection(match, 'draw-1')"
                        >
                          <div class="odds-label">平</div>
                          <div class="odds-value">
                            {{ getRqOdds(match.rq, 1) || '--' }}
                          </div>
                        </div>
                        <div
                          :class="[
                            'odds-item',
                            {
                              'odds-item-disabled':
                                getRqOdds(match.rq, 2) === '--',
                            },
                            {
                              selected: match.selectedOdds?.includes('lose-1'),
                            },
                          ]"
                          @click="toggleOddsSelection(match, 'lose-1')"
                        >
                          <div class="odds-label">负</div>
                          <div class="odds-value">
                            {{ getRqOdds(match.rq, 2) || '--' }}
                          </div>
                        </div>
                        <div v-if="match.rqSingle" class="single-select-badge">
                          <img
                            src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    class="action-section"
                    :class="{
                      selected:
                        match.selectedMorePlay &&
                        match.selectedOdds &&
                        match.selectedOdds.length > 0,
                    }"
                    @click="viewMoreOptions(match)"
                  >
                    <p
                      v-if="match.selectedOdds && match.selectedOdds.length > 0"
                    >
                      更多玩法（已选{{ match.selectedOdds.length }}项）
                    </p>
                    <p v-else>更多玩法</p>
                    <img
                      v-if="
                        match.selectedMorePlay &&
                        match.selectedOdds &&
                        match.selectedOdds.length
                      "
                      src="https://file.okayscore.com/icon/UI_tactical_home_icon01.png"
                      alt=""
                    />
                  </div>
                </div>
                <div class="match-right" @click="openNotePanel(match)">
                  <div class="note-section">
                    <img
                      src="https://file.okayscore.com/icon/UI_match_home_icon5.png"
                      alt=""
                      @click.stop="openNotePanel(match)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 任9和14场模式 - 按期数分组 -->
        <div v-else>
          <TacticalBoardIssueMatchList
            :currentTab="currentTab"
            :showToast="showToast"
          />
        </div>
      </div>

      <div class="bottom-action">
        <div v-if="currentTab === 'jz'">
          <div class="bottom-top">
            <div class="left-info">
              <p class="selected-series">
                已选<span>{{ selectedCount }}</span
                >场
              </p>
              <p @click="toggleMorePlaySelection">
                <span>{{ selectedSeries }}</span>
              </p>
            </div>
            <div class="multiplier-section">
              <p>倍数</p>

              <van-icon name="minus" size="5vw" @click="decreaseMultiplier" />
              <!-- <van-button type="default" size="small" @click="decreaseMultiplier">-</van-button> -->
              <!-- <img
                @click="decreaseMultiplier"
                src="https://file.okayscore.com/icon/UI_tactical_home_btn-.png"
                alt=""
              /> -->
              <input
                max="50"
                min="1"
                type="number"
                v-model="multiplier"
                @blur="multiplieronBlur"
                class="multiplier-value"
              />
              <!-- <span class="multiplier-value">{{ multiplier }}</span> -->
              <van-icon
                color="#DC3223"
                name="plus"
                size="5vw"
                @click="increaseMultiplier"
              />
              <!-- <img
                @click="increaseMultiplier"
                src="https://file.okayscore.com/icon/UI_tactical_home_btn.png"
                alt=""
              /> -->
              <!-- <van-button type="default" size="small" @click="increaseMultiplier">+</van-button> -->
            </div>
          </div>
          <div class="bottom-wrap">
            <div class="clear-btn" @click="clearSelection">
              <img
                src="https://file.okayscore.com/icon/UI_tactical_home_icon06.png"
                alt=""
              />
            </div>
            <div class="bet-info">
              <div class="bet-info-content">
                <span>{{ totalBets }}注 {{ rmbSymbol(totalAmount) }}元</span>
                <span>预计奖金：</span>
                <span v-if="expectedBonus.length > 0">
                  {{ rmbSymbol(expectedBonus[0].min * multiplier) }}元 -
                  {{ rmbSymbol(expectedBonus[0].max * multiplier) }}元
                </span>
              </div>
            </div>
            <p @click="createPlan">创建方案</p>
            <!-- <van-button type="primary"></van-button> -->
          </div>
        </div>
      </div>

      <!-- 笔记弹窗 -->
      <!-- 新建、编辑笔记弹出层 -->
      <NoteNew
        v-model:showNoteDialog="notePanelVisible"
        :editingNote="editingNote"
        :noteContent="noteContent"
        @closeDialog="closeNotePanel"
        @confirm="saveNote"
      />
      <!-- 过关方式弹窗 -->
      <van-popup
        v-model:show="morePlayPopupVisible"
        position="bottom"
        class="custom-popup"
      >
        <div class="popup-header">
          <p>自由过关(多选)</p>
          <van-icon
            class="cross-icon"
            name="cross"
            color="#2d2d2d"
            @click="morePlayPopupVisible = false"
          />
        </div>
        <!-- 第一行：2串1、3串1、4串1、5串1等可用的基础过关方式 -->
        <div
          class="button-row flex-row"
          v-if="availableSeriesTypes.baseSeriesTypes.length > 0"
        >
          <div
            class="btn-item"
            :class="{ selected: selectedModes.includes(item) }"
            v-for="item in availableSeriesTypes.baseSeriesTypes"
            :key="item"
            @click="handleModeSelect(item)"
          >
            {{ item }}
          </div>
        </div>
        <!-- 更多过关 -->
        <!-- <div
          class="more-title"
          v-if="availableSeriesTypes.moreSeriesTypes.length > 0"
        >
          M串N(单选)
        </div>
        <div
          class="button-grid flex-row"
          v-if="availableSeriesTypes.moreSeriesTypes.length > 0"
        >
          <div
            class="btn-item"
            :class="{ selected: selectedModes.includes(item) }"
            v-for="item in availableSeriesTypes.moreSeriesTypes"
            :key="item"
            @click="handleMoreModeSelect(item)"
          >
            {{ item }}
          </div>
        </div> -->
        <div class="popup-footer">
          <div class="btn btn-on" @click="closeMorePlayPopup">取消</div>
          <div class="btn btn-off" @click="saveMorePlaySelection">确定</div>
        </div>
      </van-popup>
    </div>

    <!-- 更多玩法选项组件 - 当showMoreOptions为true时显示 -->
    <div v-else class="more-options-container">
      <TacticalBoardMoreOptions
        :matchInfo="currentMatchData || {}"
        :selectedOdds="currentMatchData?.selectedOdds || []"
        :selectedResults="currentMatchData?.selectedResults || []"
        @confirm="handleOptionsConfirm"
      />
    </div>
  </div>
  <van-back-top class="back_top f12" bottom="2.1rem" style="opacity: 0.4"
    ><van-icon name="arrow-up" />返回顶部</van-back-top
  >
  <Footer v-show="!showMoreOptions" />
</template>
<script lang="ts" setup>
// 导入计算逻辑
import { content } from 'html2canvas/dist/types/css/property-descriptors/content'
import {
  NoteCompute,
  ComputeNote,
  ComputeBonus,
  ComputeAmount,
} from '~/composables/tool.js'
import Match from './match.vue'

// 定义类型
interface Match {
  // 使用后端原始字段名
  matchId: number
  comp: string
  home: string
  away: string
  matchTime: number
  spf?: string
  rq?: string
  bf?: string
  jq?: string
  bqc?: string
  matchNum: number
  resultId?: number
  issue?: number
  zcType?: number
  homeId?: number
  awayId?: number
  matchStatus?: string
  result?: string | null
  winTeam?: number
  udt?: string
  cdt?: string
  id?: number
  // 玩法单关支持字段
  spfSingle?: boolean // 胜平负是否支持单关
  rqSingle?: boolean // 让球胜平负是否支持单关
  bfSingle?: boolean // 比分是否支持单关
  jqSingle?: boolean // 总进球是否支持单关
  bqcSingle?: boolean // 半全场是否支持单关

  // 前端特定字段
  selectedOdds?: string[]
  selectedResults?: string[]
  supportSingleSelect?: boolean
  selectedMorePlay?: boolean
}

interface DateGroup {
  date: string
  matches: Match[]
}

// 添加期数分组接口
interface IssueGroup {
  issue: string
  matches: Match[]
}

// 初始化变量
const token = useCookie('token')
const userInfo = useCookie('userInfo')
const router = useRouter()
const route = useRoute()
const currentMorePlayMatch = ref<Match | null>(null)
// const selectedMode = ref("5串1"); // 默认选中的首行模式
const selectedMode = ref('') // 默认选中的首行模式
const selectedModes = ref<string[]>([]) // 存储多选的基础过关方式
const selectedMoreMode = ref('') // 选中的"更多过关"模式
const getTypearr: any = new Set() // 存储所选的玩法类型
const userManuallySelected = ref(false) // 标记用户是否手动选择过过关方式

// 显示当前选中的过关方式
const selectedSeries = computed(() => {
  // 如果已经手动选择了过关方式，直接返回
  if (selectedModes.value.length > 0) {
    return selectedModes.value.join(',')
  } else if (selectedMoreMode.value) {
    return selectedMoreMode.value
  }

  // 如果没有选择比赛，提示选择过关方式
  if (selectedCount.value === 0) {
    return '请选择过关方式'
  }

  // 获取可用的过关方式
  const availableTypes = availableSeriesTypes.value.baseSeriesTypes

  // 根据选中的场次自动显示对应的过关方式
  // 1场 → "单关"，2场 → "2串1"，3场 → "3串1"，依此类推
  if (selectedCount.value === 1) {
    // 只选了1场，检查是否支持单关
    if (availableTypes.includes('单关')) {
      return '单关'
    } else {
      return '最少选2场'
    }
  } else if (selectedCount.value >= 2) {
    // 选了2场或以上，自动显示对应的"N串1"
    const autoSeriesType = `${selectedCount.value}串1`
    // 检查这个过关方式是否可用
    if (availableTypes.includes(autoSeriesType)) {
      return autoSeriesType
    } else {
      // 如果不可用，选择可用的第一个非单关选项
      const defaultOption =
        availableTypes.find((type) => type !== '单关') || availableTypes[0]
      return defaultOption || '请选择过关方式'
    }
  }

  return '请选择过关方式'
})

// 状态管理
const selectedNoteMatch = ref<any>(null)
const loading = ref(true)
const createPlanState = reactive({
  loading: false,
  text: '正在创建方案...',
})
const currentTab = ref('jz')
const isQuery = ref(false) //判断是否是外部链接跳转
const matchData = ref<DateGroup[]>([])
const issueData = ref<IssueGroup[]>([])
const expandedDates = ref<Record<string, boolean>>({})
const showMoreOptions = ref(false)
const currentMatchData = ref<any>(null)

const multiplier = ref(1)
const notePanelVisible = ref(false)
const noteContent = ref('')
const morePlayPopupVisible = ref(false)

const selectedMatches = computed(() => {
  const matches: Match[] = []

  getTypearr.clear()
  if (currentTab.value === 'jz') {
    // 竞足模式下，获取所有有选中赔率的比赛
    matchData.value.forEach((dateGroup) => {
      dateGroup.matches.forEach((match) => {
        if (match.selectedOdds && match.selectedOdds.length > 0) {
          matches.push(match)
          // 记录选中的玩法类型
          match.selectedOdds.forEach((odd: string) => {
            const playType = getOddsPlayType(odd)
            getTypearr.add(playType)
          })
        }
      })
    })
  }
  console.log('matches', matches)
  return matches
})

// 为每场比赛计算所选玩法的最大赔率数组
const maxOddsPerMatch = computed(() => {
  const maxOdds: number[] = []

  // 遍历所有比赛数据
  selectedMatches.value.forEach((match) => {
    // dateGroup.matches.forEach((match) => {
    if (match.selectedOdds && match.selectedOdds.length > 0) {
      const oddsValues: number[] = []

      // 遍历选中的所有赔率类型，提取对应的赔率值
      match.selectedOdds.forEach((oddsType) => {
        let oddValue: any = transMatchOdds(match, oddsType)
        // 只添加有效的赔率值

        if (oddValue !== null && !isNaN(oddValue)) {
          oddsValues.push(oddValue)
        }
      })

      // 如果有有效的赔率值，计算最大值
      if (oddsValues.length > 0) {
        maxOdds.push(Math.max(...oddsValues))
      }
    }
    // });
  })

  return maxOdds
})
// 为每场比赛计算所选玩法的最小赔率数组
const minOddsPerMatch = computed(() => {
  const minOdds: number[] = []

  // 遍历所有比赛数据
  selectedMatches.value.forEach((match) => {
    // dateGroup.matches.forEach((match) => {
    if (match.selectedOdds && match.selectedOdds.length > 0) {
      const oddsValues: number[] = []

      // 遍历选中的所有赔率类型，提取对应的赔率值
      match.selectedOdds.forEach((oddsType) => {
        let oddValue: any = transMatchOdds(match, oddsType)

        // 只添加有效的赔率值
        if (oddValue !== null && !isNaN(oddValue)) {
          oddsValues.push(oddValue)
        }
      })

      // 如果有有效的赔率值，计算最小值
      if (oddsValues.length > 0) {
        minOdds.push(Math.min(...oddsValues))
      }
    }
    // });
  })

  return minOdds
})
const transMatchOdds = (match: Match, oddsType: string): string => {
  let oddValue: any
  if (oddsType === 'win' || oddsType === 'draw' || oddsType === 'lose') {
    // 胜平负赔率
    const spfOdds = match.spf?.split(',') || []
    if (spfOdds.length >= 3) {
      oddValue =
        spfOdds[oddsType === 'win' ? 0 : oddsType === 'draw' ? 1 : 2] || null
    }
  } else if (
    oddsType === 'win-1' ||
    oddsType === 'draw-1' ||
    oddsType === 'lose-1'
  ) {
    // 让球胜平负赔率
    const rqOdds = match.rq?.split(',') || []
    if (rqOdds.length >= 4) {
      oddValue =
        rqOdds[oddsType === 'win-1' ? 1 : oddsType === 'draw-1' ? 2 : 3] || null
    }
  } else if (oddsType.startsWith('bf')) {
    // 同时支持新格式和旧格式比分
    let bfIndex = -1
    if (oddsType.includes('-')) {
      // 新格式: bfX:Y
      const parts = oddsType.split('-')
      const score = parts[1] // 获取比分部分，如"0"
      const indexMap: Record<string, number> = {
        '1:0': 0,
        '2:0': 1,
        '2:1': 2,
        '3:0': 3,
        '3:1': 4,
        '3:2': 5,
        '4:0': 6,
        '4:1': 7,
        '4:2': 8,
        '5:0': 9,
        '5:1': 10,
        '5:2': 11,
        胜其他: 12,
        '0:0': 13,
        '1:1': 14,
        '2:2': 15,
        '3:3': 16,
        平其他: 17,
        '0:1': 18,
        '0:2': 19,
        '1:2': 20,
        '0:3': 21,
        '1:3': 22,
        '2:3': 23,
        '0:4': 24,
        '1:4': 25,
        '2:4': 26,
        '0:5': 27,
        '1:5': 28,
        '2:5': 29,
        负其他: 30,
      }
      // 检查是否存在这样的索引映射
      if (indexMap[score] !== undefined) {
        bfIndex = indexMap[score]
      } else {
        // 如果没有找到映射，则使用默认方法
        bfIndex = parseFloat(parts[0].split('bf')[1]) - 1
      }
    } else {
      // 旧格式: bf1
      bfIndex = parseFloat(oddsType.split('bf')[1]) - 1
    }
    oddValue = getBfOdds(match.bf, bfIndex) || null
  } else if (oddsType.startsWith('jq')) {
    // 总进球赔率
    const jqValue = parseFloat(oddsType.split('jq')[1])
    const jqOdds = match.jq?.split(',') || []
    if (jqValue >= 0 && jqValue < jqOdds.length) {
      oddValue = jqOdds[jqValue] || null
    }
  } else if (oddsType.startsWith('bqc')) {
    let bqcIndex = -1
    const parts = oddsType.split('-')
    const score = parts[1]
    console.log('score==========', score)
    const indexMap: Record<string, number> = {
      '33': 0,
      '31': 1,
      '30': 2,
      '13': 3,
      '11': 4,
      '10': 5,
      '03': 6,
      '01': 7,
      '00': 8,
    }
    // 检查是否存在这样的索引映射
    if (indexMap[score] !== undefined) {
      console.log('indexMap[score]', indexMap[score])
      bqcIndex = indexMap[score]
    } else {
      // 如果没有找到映射，则使用默认方法
      bqcIndex = parseFloat(parts[0].split('bqc')[1]) - 1
    }
    oddValue = getBfOdds(match.bqc, bqcIndex) || null
  }
  return oddValue || '--'
}

// 工具函数
const formatMatchTime = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  return `${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes()
  ).padStart(2, '0')}`
}

const getSpfOdds = (spfStr: string | undefined, index: number): string => {
  if (!spfStr) return '--'
  const odds = spfStr.split(',')
  return odds[index] || '--'
}

const getRqOdds = (rqStr: string | undefined, index: number): string => {
  if (!rqStr) return '--'
  const parts = rqStr.split(',')
  return parts[index + 1] || '--'
}

const getHandicap = (rqStr: string | undefined): string => {
  if (!rqStr) return ''
  const parts = rqStr.split(',')
  return parts[0] || ''
}

// 获取比分赔率
const getBfOdds = (bfStr: string | undefined, index: number): string => {
  if (!bfStr) return '--'
  const parts = bfStr.split(',')
  console.log('parts[index]', parts[index])
  return parts[index] || '--'
}

// 获取赔率类型
const getOddsPlayType = (oddsType: string): string => {
  if (oddsType === 'win' || oddsType === 'draw' || oddsType === 'lose') {
    return 'spf'
  } else if (
    oddsType === 'win-1' ||
    oddsType === 'draw-1' ||
    oddsType === 'lose-1'
  ) {
    return 'rq'
  } else if (oddsType.startsWith('bf')) {
    return 'bf'
  } else if (oddsType.startsWith('jq')) {
    return 'jq'
  } else if (oddsType.startsWith('bqc')) {
    return 'bqc'
  }
  return 'spf'
}

// 获取可用的过关方式
const availableSeriesTypes = computed(() => {
  const selectedCount = selectedMatches.value.length
  const baseSeriesTypes: any = new Set()
  const moreSeriesTypes: any = []

  // 如果没有选中比赛，返回空数组
  if (selectedCount === 0) {
    return { baseSeriesTypes: [...baseSeriesTypes], moreSeriesTypes }
  }

  // 检查所有选中的比赛是否都支持单关
  let allMatchesSupportSingle = true
  const allSelectedPlayTypes = new Set()

  for (const match of selectedMatches.value) {
    let allPlaysSupportedSingle = true

    // 然后检查该比赛选择的所有玩法是否都支持单关
    if (match.selectedOdds) {
      for (const odd of match.selectedOdds) {
        const playType = getOddsPlayType(odd)
        allSelectedPlayTypes.add(playType)

        // 根据玩法类型检查是否支持单关
        let isSingleSupported = false
        if (playType === 'spf' && match.spfSingle) {
          isSingleSupported = true
        } else if (playType === 'rq' && match.rqSingle) {
          isSingleSupported = true
        } else if (playType === 'bf' && match.bfSingle) {
          isSingleSupported = true
        } else if (playType === 'jq' && match.jqSingle) {
          isSingleSupported = true
        } else if (playType === 'bqc' && match.bqcSingle) {
          isSingleSupported = true
        }

        // 如果有任何一个玩法不支持单关，则不是全部支持单关
        if (!isSingleSupported) {
          allPlaysSupportedSingle = false
          break
        }
      }
    }

    // 如果有任何一场比赛的任何一个玩法不支持单关，则不是所有比赛都支持单关
    if (
      !allPlaysSupportedSingle ||
      !match.selectedOdds ||
      match.selectedOdds.length === 0
    ) {
      allMatchesSupportSingle = false
      // 注意：这里不再break，因为我们已经收集了所有playType
    }
  }

  // 如果所有比赛都支持单关，并且所有选中的玩法是同一种玩法，则添加单关选项
  if (allMatchesSupportSingle && allSelectedPlayTypes.size === 1) {
    baseSeriesTypes.add('单关')
  }

  // 添加常规的过关方式
  // 基础过关方式：2串1, 3串1, ..., N串1
  for (let i = 2; i <= selectedCount && i <= 8; i++) {
    baseSeriesTypes.add(`${i}串1`)
  }

  // 如果有jq玩法，最大6串1
  if (getTypearr.has('jq')) {
    baseSeriesTypes.delete('7串1')
    baseSeriesTypes.delete('8串1')
  }
  // 如果有bf或bqc玩法，最大4串有1
  if (getTypearr.has('bf') || getTypearr.has('bqc')) {
    baseSeriesTypes.delete('5串1')
    baseSeriesTypes.delete('6串1')
    baseSeriesTypes.delete('7串1')
    baseSeriesTypes.delete('8串1')
  }

  // 更多过关方式
  if (selectedCount >= 3) {
    moreSeriesTypes.push('3串3', '3串4')
  }
  if (selectedCount >= 4) {
    moreSeriesTypes.push('4串4', '4串5', '4串6', '4串11')
  }
  if (selectedCount >= 5) {
    moreSeriesTypes.push('5串5', '5串6', '5串10', '5串16', '5串20', '5串26')
  }
  if (selectedCount >= 6) {
    moreSeriesTypes.push(
      '6串6',
      '6串7',
      '6串15',
      '6串20',
      '6串22',
      '6串35',
      '6串42',
      '6串50',
      '6串57'
    )
  }
  if (selectedCount >= 7) {
    moreSeriesTypes.push('7串7', '7串8', '7串21', '7串35', '7串120')
  }
  if (selectedCount >= 8) {
    moreSeriesTypes.push('8串8', '8串9', '8串28', '8串56', '8串70', '8串247')
  }

  // 如果没有选中过关方式，默认选中第一个可用的基础过关方式
  if (
    selectedCount >= 2 &&
    selectedModes.value.length === 0 &&
    !selectedMoreMode.value
  ) {
    // 如果有单关选项且是第一个选项，默认选中第二个选项(2串1)
    if (baseSeriesTypes.has('单关') && [...baseSeriesTypes].length > 1) {
      selectedModes.value.push([...baseSeriesTypes][1])
    }
    if (!baseSeriesTypes.has('单关') && [...baseSeriesTypes].length > 0) {
      selectedModes.value.push([...baseSeriesTypes][0] || '')
    }
  }

  return {
    baseSeriesTypes: [...baseSeriesTypes],
    moreSeriesTypes,
  }
})
// M串N串关类型配置表
const seriesTypeConfig = {
  '2串1': { components: [{ type: '2串1', count: 1 }] },
  '3串1': { components: [{ type: '3串1', count: 1 }] },
  '3串3': { components: [{ type: '2串1', count: 3 }] },
  '3串4': {
    components: [
      { type: '2串1', count: 3 },
      { type: '3串1', count: 1 },
    ],
  },
  '4串1': { components: [{ type: '4串1', count: 1 }] },
  '4串4': { components: [{ type: '3串1', count: 4 }] },
  '4串5': {
    components: [
      { type: '3串1', count: 4 },
      { type: '4串1', count: 1 },
    ],
  },
  '4串6': { components: [{ type: '2串1', count: 6 }] },
  '4串11': {
    components: [
      { type: '2串1', count: 6 },
      { type: '3串1', count: 4 },
      { type: '4串1', count: 1 },
    ],
  },
  '5串1': { components: [{ type: '5串1', count: 1 }] },
  '5串5': { components: [{ type: '4串1', count: 5 }] },
  '5串6': {
    components: [
      { type: '4串1', count: 5 },
      { type: '5串1', count: 1 },
    ],
  },
  '5串10': { components: [{ type: '2串1', count: 10 }] },
  '5串16': {
    components: [
      { type: '3串1', count: 10 },
      { type: '4串1', count: 5 },
      { type: '5串1', count: 1 },
    ],
  },
  '5串20': {
    components: [
      { type: '2串1', count: 10 },
      { type: '3串1', count: 10 },
    ],
  },
  '5串26': {
    components: [
      { type: '2串1', count: 10 },
      { type: '3串1', count: 10 },
      { type: '4串1', count: 5 },
      { type: '5串1', count: 1 },
    ],
  },
  '6串1': { components: [{ type: '6串1', count: 1 }] },
  '6串6': { components: [{ type: '5串1', count: 6 }] },
  '6串7': {
    components: [
      { type: '5串1', count: 6 },
      { type: '6串1', count: 1 },
    ],
  },
  '6串15': { components: [{ type: '2串1', count: 15 }] },
  '6串20': { components: [{ type: '3串1', count: 20 }] },
  '6串22': {
    components: [
      { type: '4串1', count: 15 },
      { type: '5串1', count: 6 },
      { type: '6串1', count: 1 },
    ],
  },
  '6串35': {
    components: [
      { type: '2串1', count: 15 },
      { type: '3串1', count: 20 },
    ],
  },
  '6串42': {
    components: [
      { type: '3串1', count: 20 },
      { type: '4串1', count: 15 },
      { type: '5串1', count: 6 },
      { type: '6串1', count: 1 },
    ],
  },
  '6串50': {
    components: [
      { type: '2串1', count: 15 },
      { type: '3串1', count: 20 },
      { type: '4串1', count: 15 },
    ],
  },
  '6串57': {
    components: [
      { type: '2串1', count: 15 },
      { type: '3串1', count: 20 },
      { type: '4串1', count: 15 },
      { type: '5串1', count: 6 },
      { type: '6串1', count: 1 },
    ],
  },
  '7串1': { components: [{ type: '7串1', count: 1 }] },
  '7串7': { components: [{ type: '6串1', count: 7 }] },
  '7串8': {
    components: [
      { type: '6串1', count: 7 },
      { type: '7串1', count: 1 },
    ],
  },
  '7串21': { components: [{ type: '5串1', count: 21 }] },
  '7串35': { components: [{ type: '4串1', count: 35 }] },
  '7串120': {
    components: [
      { type: '2串1', count: 21 },
      { type: '3串1', count: 35 },
      { type: '4串1', count: 35 },
      { type: '5串1', count: 21 },
      { type: '6串1', count: 7 },
      { type: '7串1', count: 1 },
    ],
  },
  '8串1': { components: [{ type: '8串1', count: 1 }] },
  '8串8': { components: [{ type: '7串1', count: 8 }] },
  '8串9': {
    components: [
      { type: '7串1', count: 8 },
      { type: '8串1', count: 1 },
    ],
  },
  '8串28': { components: [{ type: '6串1', count: 28 }] },
  '8串56': { components: [{ type: '5串1', count: 56 }] },
  '8串70': { components: [{ type: '4串1', count: 70 }] },
  '8串247': {
    components: [
      { type: '2串1', count: 28 },
      { type: '3串1', count: 56 },
      { type: '4串1', count: 70 },
      { type: '5串1', count: 56 },
      { type: '6串1', count: 28 },
      { type: '7串1', count: 8 },
      { type: '8串1', count: 1 },
    ],
  },
}

// 添加提示函数
const showToast = (message: string) => {
  // 如果使用了vant等UI库，可以直接调用对应的toast组件
  // 这里使用简单的实现
  const toast = document.createElement('div')
  toast.className = 'custom-toast'
  toast.innerText = message
  toast.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: 10px 20px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    border-radius: 4px;
    z-index: 9999;
  `
  document.body.appendChild(toast)
  setTimeout(() => {
    document.body.removeChild(toast)
  }, 2000)
}

const selectedCount = computed(() => {
  return selectedMatches.value.length
})

// 监听可用过关方式的变化，自动设置默认选择并清理无效选项
watch(
  availableSeriesTypes,
  (newTypes) => {
    // 1. 清理 selectedModes 中不再可用的选项
    if (selectedModes.value.length > 0) {
      const availableSet = new Set(newTypes.baseSeriesTypes)
      const validModes = selectedModes.value.filter((mode) =>
        availableSet.has(mode)
      )

      // 如果有选项被移除了，更新 selectedModes
      if (validModes.length !== selectedModes.value.length) {
        selectedModes.value = validModes
      }
    }

    // 2. 检查是否需要自动更新（只在用户没有手动选择时才自动更新）
    const shouldAutoUpdate = () => {
      // 如果用户已经手动选择过，不再自动更新
      if (userManuallySelected.value) return false

      // 如果用户手动选择了"更多过关"模式，不自动更新
      if (selectedMoreMode.value) return false

      // 如果没有可用的过关方式，不更新
      if (newTypes.baseSeriesTypes.length === 0) return false

      // 如果当前没有选择任何过关方式，需要自动设置
      if (selectedModes.value.length === 0) return true

      // 检查当前选择是否符合场次数量
      // 如果选了1场，应该是"单关"；如果选了2场，应该是"2串1"，依此类推
      const currentSelection = selectedModes.value[0] // 取第一个选择

      // 如果只选了1场
      if (selectedCount.value === 1) {
        // 当前不是单关，需要更新为单关（如果支持）
        return (
          currentSelection !== '单关' &&
          newTypes.baseSeriesTypes.includes('单关')
        )
      }

      // 如果选了2场或以上
      if (selectedCount.value >= 2) {
        const expectedSeriesType = `${selectedCount.value}串1`
        // 当前选择不是对应的"N串1"，需要更新
        return (
          currentSelection !== expectedSeriesType &&
          newTypes.baseSeriesTypes.includes(expectedSeriesType)
        )
      }

      return false
    }

    // 3. 自动设置默认过关方式
    if (shouldAutoUpdate()) {
      // 如果只选了1场且支持单关，自动选择单关
      if (
        selectedCount.value === 1 &&
        newTypes.baseSeriesTypes.includes('单关')
      ) {
        selectedModes.value = ['单关']
      }
      // 如果选了2场或以上，自动选择对应的"N串1"
      else if (selectedCount.value >= 2) {
        const autoSeriesType = `${selectedCount.value}串1`
        // 检查这个过关方式是否可用
        if (newTypes.baseSeriesTypes.includes(autoSeriesType)) {
          selectedModes.value = [autoSeriesType]
        } else {
          // 如果不可用，选择可用的第一个非单关选项
          const defaultOption =
            newTypes.baseSeriesTypes.find((type) => type !== '单关') ||
            newTypes.baseSeriesTypes[0]
          if (defaultOption) {
            selectedModes.value = [defaultOption]
          }
        }
      }
    }
  },
  { deep: true }
)

// 计算所有选中的玩法数量
const totalPlayCount = computed(() => {
  let count = 0
  if (currentTab.value === 'jz') {
    matchData.value.forEach((dateGroup) => {
      dateGroup.matches.forEach((match) => {
        if (match.selectedOdds) {
          count += match.selectedOdds.length
        }
      })
    })
  } else {
    issueData.value.forEach((issueGroup) => {
      issueGroup.matches.forEach((match) => {
        if (match.selectedResults) {
          count += match.selectedResults.length
        }
      })
    })
  }
  return count
})
const playTypeCountArray = computed(() => {
  const array: number[] = []

  matchData.value.forEach((dateGroup) => {
    dateGroup.matches.forEach((match) => {
      if (match.selectedOdds && match.selectedOdds.length > 0) {
        // 计算该比赛所选不同玩法的选项个数和
        const oddsCount = match.selectedOdds.length
        array.push(oddsCount)
      } else {
        // 如果没有选中任何赔率，添加0
        // array.push(0);
      }
    })
  })

  return array
})

// 计算总注数
const totalBets = computed(() => {
  const arr = playTypeCountArray.value
  let note = ComputeNote(arr, selectedSeries.value)
  return note
})

// 计算总金额
const totalAmount = computed(() => {
  // 单注2元，格式化显示为两位小数
  const amount = ComputeAmount(totalBets.value, multiplier.value)
  return amount.toFixed(2)
})

// 计算预期奖金范围
const expectedBonus = computed(() => {
  const matches = selectedMatches.value

  // 如果没有选中比赛，返回空数组
  if (!matches || matches.length === 0) {
    return []
  }

  const seriesTypes = selectedSeries.value.split(',')
  const onlySingle = seriesTypes.includes('单关')
  const maxOdds = maxOddsPerMatch.value
  const minOdds = minOddsPerMatch.value
  // 当全部都是单关的情况
  let all_single_min = 0
  let all_single_max = 0
  if (onlySingle) {
    for (let i = 0; i < minOdds.length; i++) {
      all_single_min += (Math.round(parseFloat(minOdds[i]) * 100) / 100) * 2
    }
    for (let i = 0; i < maxOdds.length; i++) {
      all_single_max += (Math.round(parseFloat(maxOdds[i]) * 100) / 100) * 2
    }
  }

  // 处理多个串关的情况
  if (seriesTypes.length > 1) {
    const doublesmin: number[] = []
    const doublesmax: number[] = []
    // 收集所有串关的奖金数据
    let singleMin = 0 //有单关的时候，记录最小的预算金额

    for (const series of seriesTypes) {
      const bonusResult = ComputeBonus(maxOdds, minOdds, series)
      if (series === '单关') {
        let getMin = Math.min(...minOdds)
        singleMin += (Math.round(parseFloat(getMin) * 100) / 100) * 2
        continue
      }
      doublesmin.push(bonusResult[0].min)
      doublesmax.push(bonusResult[0].max)
    }

    // 计算总体最小奖金和最大奖金总和
    let min = ''
    let sum = doublesmax.reduce((a, b) => a + b, 0)

    // 有单关时，最小奖金为单关最小奖金和其他串关最小奖金之和
    if (singleMin != 0 && onlySingle) {
      min = singleMin.toFixed(2)
    } else {
      min = Math.min(...doublesmin).toFixed(2)
    }

    // 有单关时，最大奖金为单关最大奖金和其他串关最大奖金之和
    if (maxOdds.length > 1 && onlySingle) {
      sum = sum + all_single_max
    }
    if (maxOdds.length == 1 && onlySingle) {
      sum = sum + singleMin
    }

    return [{ min, max: sum.toFixed(2) }]
  }

  // 处理单个/多串关的情况
  const singleSeries = seriesTypes[0]
  const res = ComputeBonus(maxOdds, minOdds, singleSeries)
  let single_max = 0
  let single_min = 0
  let sum = 0
  if (onlySingle) {
    single_min = Math.min(...minOdds)
    single_max = Math.max(...maxOdds)
    let is_quarter = single_min == single_max ? 1 : 0
    if (minOdds.length == 1 && is_quarter == 1) {
      single_max = 0
      sum += (Math.round(parseFloat(single_min) * 100) / 100) * 2
    }
    if (maxOdds.length == 1 && is_quarter == 0) {
      sum += (Math.round(parseFloat(single_max) * 100) / 100) * 2
    }

    // 仅单关，但是有多个赔率
    if (maxOdds.length > 1 && is_quarter == 0) {
      sum += all_single_max
    }

    return res.map((item: any) => ({
      max: sum,
      min: (Math.round(parseFloat(single_min) * 100) / 100) * 2,
    }))
  }
  // 格式化奖金数据，保留两位小数
  return res.map((item: any) => ({
    min: Math.round(parseFloat(item.min) * 100) / 100,
    max: Math.round(parseFloat(item.max) * 100) / 100,
  }))
})
// 检查是否可以添加不同玩法类型的选择
const canAddDifferentPlayType = (
  match: Match,
  newPlayType: string
): boolean => {
  // 检查当前比赛是否已经选择了其他类型的玩法
  if (match.selectedOdds && match.selectedOdds.length > 0) {
    const existingPlayTypes = new Set<string>()
    match.selectedOdds.forEach((odd) => {
      existingPlayTypes.add(getOddsPlayType(odd))
    })

    // 如果当前比赛已经选择了其他类型的玩法，不允许添加新的不同类型的玩法
    if (existingPlayTypes.size > 0 && !existingPlayTypes.has(newPlayType)) {
      showToast('每场比赛只能选择一种类型的玩法')
      return false
    }
  }

  return true
}
// 只有一场比赛可以选多种玩法（不要删，后期可能需要支持）
// const canAddDifferentPlayType = (
//   match: Match,
//   newPlayType: string
// ): boolean => {
//   // 检查是否有其他比赛选择了多种玩法类型
//   let hasOtherMultiPlayMatch = false;

//   for (const m of selectedMatches.value) {
//     // 跳过当前正在处理的比赛
//     if (String(m.matchId) === String(match.matchId)) continue;

//     // 检查是否包含不同玩法类型
//     if (m.selectedOdds && m.selectedOdds.length > 0) {
//       const playTypes = new Set<string>();
//       m.selectedOdds.forEach((oddType) => {
//         playTypes.add(getOddsPlayType(oddType));
//       });

//       if (playTypes.size > 1) {
//         hasOtherMultiPlayMatch = true;
//         break;
//       }
//     }
//   }

//   // 如果有其他比赛选择了多种玩法，当前比赛只能选择一种玩法类型
//   if (hasOtherMultiPlayMatch) {
//     // 检查当前比赛已选的玩法类型
//     if (match.selectedOdds && match.selectedOdds.length > 0) {
//       const existingPlayTypes = new Set<string>();
//       match.selectedOdds.forEach((odd) => {
//         existingPlayTypes.add(getOddsPlayType(odd));
//       });

//       // 如果当前要添加的玩法类型与已有类型不同，不允许添加
//       if (!existingPlayTypes.has(newPlayType)) {
//         showToast("已有其他比赛选择了多种玩法，当前比赛只能选择一种玩法类型");
//         return false;
//       }
//     }
//   }

//   return true;
// };

// 切换赔率选择状态
const toggleOddsSelection = (match: Match, oddsType: string) => {
  // 当前点击的赔率值是 -- 则不可以选择
  if (transMatchOdds(match, oddsType) === '--') {
    return
  }
  if (!match.selectedOdds) {
    match.selectedOdds = []
  }

  const index = match.selectedOdds.indexOf(oddsType)
  if (index > -1) {
    // 如果已选中，则取消选择 - 使用新数组引用确保响应式更新
    const updatedMatch = { ...match }
    updatedMatch.selectedOdds = updatedMatch.selectedOdds?.filter(
      (item) => item !== oddsType
    )
    console.log('updatedMatch============', updatedMatch)
    // 找到并更新matchData中的对应比赛
    updateMatchInData(updatedMatch)
  } else {
    // 检查是否已经选择了8场比赛，并且当前比赛之前没有被选中
    const isMatchCurrentlySelected = match.selectedOdds.length > 0
    if (!isMatchCurrentlySelected && selectedCount.value >= 8) {
      showToast('最多只能选择8场比赛')
      return
    }

    // 获取当前要添加的玩法类型
    const newPlayType = getOddsPlayType(oddsType)

    // 检查是否可以添加不同玩法类型
    if (!canAddDifferentPlayType(match, newPlayType)) {
      return
    }

    // 检查是否只选了一场比赛，且当前要添加的玩法不支持单关
    if (selectedCount.value === 0 && match.selectedOdds.length === 0) {
      // 检查当前要添加的玩法是否支持单关
      let isSingleSupported = false
      if (newPlayType === 'spf' && match.spfSingle) {
        isSingleSupported = true
      } else if (newPlayType === 'rq' && match.rqSingle) {
        isSingleSupported = true
      } else if (newPlayType === 'bf' && match.bfSingle) {
        isSingleSupported = true
      } else if (newPlayType === 'jq' && match.jqSingle) {
        isSingleSupported = true
      } else if (newPlayType === 'bqc' && match.bqcSingle) {
        isSingleSupported = true
      }

      if (!isSingleSupported) {
        showToast('所选玩法最少需要选择2场比赛')
      }
    }

    // 创建新的match对象并更新selectedOdds
    const updatedMatch = { ...match }
    updatedMatch.selectedOdds = [...updatedMatch.selectedOdds, oddsType]
    updateMatchInData(updatedMatch)
  }
}

// 添加更新matchData中比赛的辅助函数
const updateMatchInData = (updatedMatch: Match) => {
  const updatedMatchIdStr = String(updatedMatch.matchId)
  matchData.value = matchData.value.map((dateGroup) => ({
    ...dateGroup,
    matches: dateGroup.matches.map((match) =>
      String(match.matchId) === updatedMatchIdStr ? updatedMatch : match
    ),
  }))
}

// 切换tab
const switchTab = (tab: string) => {
  currentTab.value = tab
  fetchMatchData() // 切换tab时重新获取数据
}

const toggleMorePlaySelection = (match: any) => {
  // 创建一个副本以确保响应式更新
  const updatedMatch = { ...match }

  // 切换更多玩法选中状态
  updatedMatch.selectedMorePlay = !updatedMatch.selectedMorePlay

  updateMatchInData(updatedMatch)

  // 如果选中了更多玩法，打开底部弹层
  if (updatedMatch.selectedMorePlay) {
    currentMorePlayMatch.value = updatedMatch
    morePlayPopupVisible.value = true
  }
}

const closeMorePlayPopup = () => {
  morePlayPopupVisible.value = false
}
const saveMorePlaySelection = () => {
  // 保存当前选中的更多玩法
  if (currentMorePlayMatch.value) {
    currentMorePlayMatch.value.selectedMorePlay = true
    updateMatchInData(currentMorePlayMatch.value)
  }
  morePlayPopupVisible.value = false
}
// 处理首行模式选择
const handleModeSelect = (mode) => {
  // 标记用户已手动选择过关方式
  userManuallySelected.value = true

  const index = selectedModes.value.indexOf(mode)
  if (index > -1) {
    // 如果已选中，则取消选择
    selectedModes.value.splice(index, 1)
  } else {
    // 如果是新选择，先清除更多过关的选择
    selectedMoreMode.value = ''

    // 处理单关和其他串关的互斥
    if (mode === '单关') {
      selectedModes.value = ['单关']
    } else {
      // 如果选了其他串关，移除单关
      const singleIndex = selectedModes.value.indexOf('单关')
      if (singleIndex > -1) {
        selectedModes.value.splice(singleIndex, 1)
      }
      selectedModes.value.push(mode)
    }
  }
}

// 处理更多过关模式选择
const handleMoreModeSelect = (mode: any) => {
  // 确保M串N只能单选
  selectedMoreMode.value = selectedMoreMode.value === mode ? '' : mode

  // 如果选择了M串N，清除所有基础过关方式的选择
  if (selectedMoreMode.value) {
    selectedModes.value = []
    selectedMode.value = ''
  }
}
// 清空选择
const clearSelection = () => {
  if (currentTab.value === 'jz') {
    matchData.value.forEach((dateGroup) => {
      dateGroup.matches.forEach((match) => {
        match.selectedOdds = []
        match.selectedMorePlay = false // 同时清空更多玩法的选中状态
      })
    })
  }

  // 清空所有过关方式的选择
  selectedMode.value = ''
  selectedModes.value = []
  selectedMoreMode.value = ''

  // 重置手动选择标记，允许重新自动建议
  userManuallySelected.value = false
}

// 切换日期组展开收起
const toggleDateGroup = (date: string) => {
  expandedDates.value[date] = !expandedDates.value[date]
}

// 查看历史方案
const viewHistory = () => {
  if (!token.value) {
    showToast('请先登录, 再进行操作')
    router.push('/login')
    return
  }
  router.push('/tactical-board/history')
}
// 更多玩法
const viewMoreOptions = (match: Match) => {
  console.log('viewMoreOptions========', match)
  currentMatchData.value = match
  showMoreOptions.value = true
}

// 处理选项确认
const handleOptionsConfirm = (data: any) => {
  console.log('handleOptionsConfirm========', data)
  if (currentMatchData.value) {
    // 创建更新后的比赛对象
    const updatedMatch = {
      ...currentMatchData.value,
      selectedOdds: data.selectedOdds,
      selectedResults: data.selectedResults || [],
    }
    console.log('playTypes========', updatedMatch)
    // 更新matchData中的对应比赛
    updateMatchInData(updatedMatch)

    // 检查更新后是否有多种玩法类型
    const playTypes = new Set<string>()
    updatedMatch.selectedOdds.forEach((odd: string) => {
      playTypes.add(getOddsPlayType(odd))
    })

    // 标记为选中了更多玩法
    updatedMatch.selectedMorePlay = true

    // 关闭更多选项页面，返回主页面
    showMoreOptions.value = false
    // const selectedOddsPrice = getSelectedMatchOdds(updatedMatch);
    // 显示提示

    showToast(`已成功选择${data.selectedOdds.length}个选项`)
  }
}

// 打开笔记面板
const matchNotes = ref<Record<string, string>>({}) // 存储比赛笔记
const editingNote = ref<any>(null)
// 打开笔记对话框
const openNotePanel = async (match: any) => {
  if (!token.value) {
    showToast('请先登录, 再进行操作')
    router.push('/login')
  } else {
    selectedNoteMatch.value = match
    // 检查是否有已保存的笔记
    noteContent.value = matchNotes.value[match.matchId] || ''
    if (!noteContent.value) {
      await fetchMatchNote(match.matchId)
    }
    notePanelVisible.value = true
  }
}

// 获取比赛笔记
const fetchMatchNote = async (matchId: string) => {
  try {
    const { result, status } = await useRequest.get(
      `/java/match-note/getMacthNote`,
      {
        matchId: matchId,
      }
    )
    editingNote.value = false
    if (status === 'success') {
      noteContent.value = result.note || ''
    }
    if (noteContent.value != '') {
      editingNote.value = true
    }
  } catch (error) {
    console.error('获取笔记失败:', error)
  }
}
// 关闭笔记面板
const closeNotePanel = () => {
  notePanelVisible.value = false
  noteContent.value = ''
  editingNote.value = false
}

// 保存笔记
const saveNote = async (localNoteContent: string) => {
  if (!localNoteContent.trim()) {
    showToast('笔记内容不能为空')
    return
  }
  noteContent.value = localNoteContent

  try {
    const params = {
      matchId: selectedNoteMatch.value.matchId,
      content: noteContent.value.trim(),
    }
    const { result, status } = await useRequest.get(
      '/java/match-note/modify',
      params
    )
    if (status === 'success') {
      let str_notice = editingNote.value ? '更新' : '创建'
      showToast(`笔记${str_notice}成功`)
    }

    // 关闭弹窗并刷新列表
    notePanelVisible.value = false
    editingNote.value = false
    // await fetchMatchNote(selectedMatch.value.matchId);
  } catch (error) {
    console.error('保存笔记失败:', error)
    showToast('保存失败，请重试')
  }
}

// 倍数输入框失去焦点时触发
const multiplieronBlur = () => {
  if (multiplier.value > 50) {
    multiplier.value = 50
    showToast('最多增加50倍')
    return
  }
  if (multiplier.value < 1) {
    multiplier.value = 1
    showToast('最小倍数是1倍')
    return
  }
}

// 增加倍数
const increaseMultiplier = () => {
  if (multiplier.value < 50) {
    multiplier.value++
  }
}

// 减少倍数
const decreaseMultiplier = () => {
  if (multiplier.value > 1) {
    multiplier.value--
  }
  if (multiplier.value <= 1) {
    multiplier.value = 1
    showToast('最小倍数是1倍')
  }
}

// 清空选择
// const clearSelection = () => {
//   matchData.value.forEach(dateGroup => {
//     dateGroup.matches.forEach(match => {
//       match.isSelected = false;
//       match.selectedResult = undefined;
//     });
//   });
// };

const generateSelectedData = () => {
  // 从selectedMatches计算属性获取选中的比赛
  const matches = selectedMatches.value
  console.log('matches==================:', matches)
  // 生成用于计算注数和传递到后端的格式
  const formattedData = {
    betCount: totalBets.value, // 总注数
    multiplier: multiplier.value, // 倍数
    amount: totalAmount.value, // 总金额
    expectedBonus:
      expectedBonus.value && expectedBonus.value.length > 0
        ? [expectedBonus.value[0].min, expectedBonus.value[0].max]
        : undefined, // 预期奖金
    seriesType: selectedSeries.value, // 过关方式selectedSeries
    selectedMatches: matches.map((match) => ({
      matchId: match.matchId,
      comp: match.comp,
      home: match.home,
      away: match.away,
      matchTime: match.matchTime,
      issue: match.issue,
      matchNum: match.matchNum,
      // 根据字符串类型的selectedOdds生成对应的对象数组
      selectedOdds: match.selectedOdds?.map((odd) => {
        // 根据odd字符串确定类型、值和标签
        let type, value, label
        if (odd === 'win') {
          type = 'spf3'
          // value = getSpfOdds(match.spf, 0);
          value = transMatchOdds(match, odd)
          label = '胜'
        } else if (odd === 'draw') {
          type = 'spf1'
          // value = getSpfOdds(match.spf, 1);
          value = transMatchOdds(match, odd)
          label = '平'
        } else if (odd === 'lose') {
          type = 'spf0'
          // value = getSpfOdds(match.spf, 2);
          value = transMatchOdds(match, odd)
          label = '负'
        } else if (odd === 'win-1') {
          type = 'rq3'
          // value = getRqOdds(match.rq, 0);
          value = transMatchOdds(match, odd)
          label = '胜'
        } else if (odd === 'draw-1') {
          type = 'rq1'
          // value = getRqOdds(match.rq, 1);
          value = transMatchOdds(match, odd)
          label = '平'
        } else if (odd === 'lose-1') {
          type = 'rq0'
          // value = getRqOdds(match.rq, 2);
          value = transMatchOdds(match, odd)
          label = '负'
        } else if (odd.startsWith('bf')) {
          type = `bf${odd.split('bf')[1]}`
          // value = getBfOdds(match.bf, bfIndex);
          value = transMatchOdds(match, odd)
          label = `比分${odd.split('bf')[1]}`
        } else if (odd.startsWith('jq')) {
          const jqValue = parseFloat(odd.split('jq')[1])
          type = `jq${jqValue}`
          // value = getJqOdds(match.jq, jqValue);
          value = transMatchOdds(match, odd)
          label = `${jqValue}球`
        } else if (odd.startsWith('bqc')) {
          const bqcType = odd.split('bqc')[1]
          type = `bqc${bqcType}`
          // value = getBqcOdds(match.bqc, bqcType);
          value = transMatchOdds(match, odd)
          label = `半全场${odd.split('bqc')[1]}`
        } else {
          // 默认处理
          type = 'spf3'
          // value = getSpfOdds(match.spf, 0);
          value = transMatchOdds(match, odd)
          label = '胜'
        }
        return { type, value, label }
      }),
      // 根据不同玩法类型添加相应的数据
      ...(match.spf && { spf: match.spf }),
      ...(match.rq && { rq: match.rq }),
      ...(match.bf && { bf: match.bf }),
      ...(match.jq && { jq: match.jq }),
      ...(match.bqc && { bqc: match.bqc }),
    })),
  }

  return formattedData
}

/**
 * 转换竞彩数据结构：确保 home/away 字段必现
 * @param {Object} originalData - 原数据（generateSelectedData 生成的 formattedData）
 * @param {number} tcType - 体彩类型（22-竞足，41-14场胜负/任选9场）
 * @returns {Object} 目标格式数据（含完整 home/away 字段）
 */
const transformLotteryData = (originalData: any, tcType: number) => {
  const transformedData = {
    tcType: tcType,
    betCount: originalData.betCount,
    multiplier: originalData.multiplier,
    matchNum: originalData.selectedMatches[0]?.issue || '',
    amount: originalData.amount,
    matchId: originalData.matchId,
    // 转换为一维数组格式
    expectedBonus: originalData.expectedBonus,
    seriesType: originalData.seriesType,
    // 修复：确保 selectedMatches 中每个元素都有 home/away
    selectedMatches: transformSelectedMatches(originalData.selectedMatches),
  }

  return transformedData
}

/**
 * 子函数：转换比赛列表，强制保留 home/away 字段
 */
const transformSelectedMatches = (originalMatches: any) => {
  return originalMatches.map((match: any) => {
    // 强制保留 home/away：优先取原数据的 homeTeam/awayTeam，无则为空字符串（避免字段缺失）
    const baseInfo = {
      comp: match.comp,
      home: match.home,
      away: match.away,
      matchTime: match.matchTime,
      matchId: match.matchId,
      matchNum: match.matchNum,
      playTypes: [],
    }

    // 玩法映射关系（不变）
    const playMap = {
      spf: 'spfOdds',
      rq: 'rqOdds',
      bf: 'bfOdds',
      jq: 'jqOdds',
      bqc: 'bqcOdds',
    }

    // 初始化玩法赔率数组（不变）
    const playOdds = {}
    Object.values(playMap).forEach((key) => {
      playOdds[key] = []
    })

    // 分类填充赔率（不变）
    match.selectedOdds.forEach((odd) => {
      const playPrefix = getPlayPrefix(odd.type)
      const targetKey = playMap[playPrefix]

      if (targetKey) {
        const oddValue = odd.value === '--' ? '--' : odd.value
        playOdds[targetKey].push({
          type: odd.type,
          rq: Number(match.rq.split(',')[0]),
          value: oddValue,
          label: odd.label,
        })

        if (!baseInfo.playTypes.includes(playPrefix)) {
          baseInfo.playTypes.push(playPrefix)
        }
      }
    })

    // 合并基础信息和玩法赔率（不变）
    const mergedData = { ...baseInfo }
    Object.entries(playOdds).forEach(([key, value]) => {
      if (value.length > 0) {
        mergedData[key] = value
      }
    })

    return mergedData
  })
}

/**
 * 辅助函数：提取玩法前缀（不变）
 */
const getPlayPrefix = (oddType: string) => {
  if (oddType.startsWith('rq')) return 'rq'
  if (oddType.startsWith('spf')) return 'spf'
  if (oddType.startsWith('bf')) return 'bf'
  if (oddType.startsWith('jq')) return 'jq'
  if (oddType.startsWith('bqc')) return 'bqc'
  return ''
}

// 创建方案 - 带防抖机制
const createPlan = () => {
  if (!token.value || !(userInfo.value as any)?.uid) {
    showToast('请先登录, 再进行操作')
    router.push('/login')
    return
  }
  // 检查是否只选了一场比赛
  if (selectedCount.value === 1) {
    const match = selectedMatches.value[0]
    let needMultipleMatches = false

    // 检查该比赛选择的玩法是否都支持单关
    if (match.selectedOdds) {
      for (const odd of match.selectedOdds) {
        const playType = getOddsPlayType(odd)

        // 根据玩法类型检查是否支持单关
        let isSingleSupported = false
        if (playType === 'spf' && match.spfSingle) {
          isSingleSupported = true
        } else if (playType === 'rq' && match.rqSingle) {
          isSingleSupported = true
        } else if (playType === 'bf' && match.bfSingle) {
          isSingleSupported = true
        } else if (playType === 'jq' && match.jqSingle) {
          isSingleSupported = true
        } else if (playType === 'bqc' && match.bqcSingle) {
          isSingleSupported = true
        }

        // 如果有任何一个玩法不支持单关，则需要选择多场比赛
        if (!isSingleSupported) {
          needMultipleMatches = true
          break
        }
      }
    }

    if (needMultipleMatches) {
      showToast('所选玩法最少需要选择2场比赛')
      return
    }
  }
  ///金额限制条件
  if (Number(totalAmount.value) <= 0) {
    showToast('请选择比赛!')
    return
  }

  console.log('totalAmount.value', totalAmount.value)
  // 下单金额需要在 20 ～ 20000 之间，否则提示错误：金额范围20-20000
  if (Number(totalAmount.value) < 20 || Number(totalAmount.value) > 20000) {
    showToast('投注金额范围为20元-20000元，请重新选择')
    return
  }

  // if (
  //   totalAmount.value &&
  //   (Number(totalAmount.value) < 2 || Number(totalAmount.value) > 5000000)
  // ) {
  //   showToast("方案金额过大无法创建!")
  //   // showToast("所选玩法奖金范围为5元-5000000元，不支持下单");
  //   // showToast("下注总金额范围为2元-5000000元");  // 提示修改
  //   return;
  // }

  // 1. 生成特定格式的数据
  const selectedData = generateSelectedData()
  // 3. 传递数据到后端的准备（这里仅做示例，实际传递需要调用API）
  if (currentTab.value === 'jz' && !createPlanState.loading) {
    const requestData = transformLotteryData(selectedData, 22)
    console.log('requestData:', requestData)
    // 4. 显示加载状态
    createPlanState.loading = true
    createPlanRequest(requestData)
  }
  console.log('准备传递到后端的数据:', selectedData)
}

//接口ing求
const createPlanRequest = async (requestData: any) => {
  try {
    const { result, status, errorCode } = await useRequest.post(
      '/java/plan/save',
      requestData
    )
    if (status == 'success') {
      const planId = result?.id || ''
      router.push(`/tactical-board/${planId}`)
      setTimeout(() => {
        createPlanState.loading = false
        showToast('创建方案成功')
      }, 300)
    }
    if (status == 'fail' && errorCode == '401') {
      showToast('请先登录, 再进行操作')
      router.push('/login')
    }
  } catch (error) {
    createPlanState.loading = false
    console.error('创建方案失败:', error)
  }
}

// 转换API数据到DateGroup格式
const transformApiDataToDateGroup = (apiData: any[]): DateGroup[] => {
  if (!apiData || !Array.isArray(apiData)) {
    return []
  }

  const dateGroups: DateGroup[] = []

  apiData.forEach((dateItem) => {
    // 解析日期信息
    const dateTimestamp = dateItem.date * 1000
    const matchDate = new Date(dateTimestamp)
    const dateStr = `${matchDate.getFullYear()}-${String(
      matchDate.getMonth() + 1
    ).padStart(2, '0')}-${String(matchDate.getDate()).padStart(2, '0')}`
    const weekDay = ['日', '一', '二', '三', '四', '五', '六'][
      matchDate.getDay()
    ]
    const displayDate = `${dateStr} 周${weekDay}`
    // 处理该日期下的所有比赛，保留原始字段名
    const matches: Match[] = (dateItem.data || []).map((matchData: any) => {
      // 解析sell_status字符串
      let spfSingle = false,
        rqSingle = false,
        bfSingle = false,
        jqSingle = false,
        bqcSingle = false
      console.log('胜平负111===================:', matchData.sellStatus)
      if (matchData.sellStatus) {
        const statuses = matchData.sellStatus.split(',')
        console.log('胜平负222===================:', statuses)
        //     "sell_status": "1,1,2,2,2",
        // //销售状态码，
        // 足球顺序：胜平负,让球,比分,进 球数,半全场
        // 状态码：1-仅过关、2-单关和过关
        if (statuses.length >= 5) {
          // 胜平负
          if (statuses[0] == '2') {
            console.log('胜平负333===================:', statuses[0])
            spfSingle = true
          } else {
            spfSingle = false
          }
          // 让球
          if (statuses[1] === '2') {
            rqSingle = true
          } else {
            rqSingle = false
          }
          // 比分
          if (statuses[2] === '2') {
            bfSingle = true
          } else {
            bfSingle = false
          }
          // 进球数
          if (statuses[3] === '2') {
            jqSingle = true
          } else {
            jqSingle = false
          }
          // 半全场
          if (statuses[4] === '2') {
            bqcSingle = true
          } else {
            bqcSingle = false
          }
        }
      }
      // else {
      //   // 兼容旧数据格式
      //   spfSingle = matchData.spfSingle || false;
      //   rqSingle = matchData.rqSingle || false;
      //   bfSingle = matchData.bfSingle || false;
      //   jqSingle = matchData.jqSingle || false;
      //   bqcSingle = matchData.bqcSingle || false;
      // }

      // 保留原始字段，并添加必要的前端字段
      return {
        ...matchData,
        selectedOdds: [],
        selectedResults: [],
        supportSingleSelect:
          spfSingle || rqSingle || bfSingle || jqSingle || bqcSingle,
        // 处理单关支持字段
        spfSingle,
        rqSingle,
        bfSingle,
        jqSingle,
        bqcSingle,
      }
    })

    // 只添加有比赛的日期组
    if (matches.length > 0) {
      dateGroups.push({
        date: displayDate,
        matches,
      })
    }
  })

  // 按日期排序
  dateGroups.sort((a, b) => {
    // 提取日期部分进行比较
    const dateA = a.date.split(' ')[0]
    const dateB = b.date.split(' ')[0]
    return new Date(dateA).getTime() - new Date(dateB).getTime()
  })

  return dateGroups
}
const fetchMatchData = async () => {
  try {
    loading.value = true
    // 模拟数据和API调用
    if (currentTab.value === 'jz') {
      // 竞足模式：调用真实API获取数据
      const { result } = await useRequest.get('/java/jc/match-odds/list', {
        zcType: 22,
      })

      // 如果API返回数据，则使用API数据；否则使用模拟数据
      if (result && result.length > 0) {
        // 转换API数据到DateGroup格式
        const transformedData = transformApiDataToDateGroup(result)
        matchData.value = transformedData

        // 默认展开所有日期组
        transformedData.forEach((group) => {
          expandedDates.value[group.date] = true
        })
      }
    }
  } catch (error) {
    console.error('Failed to fetch match data:', error)
  } finally {
    loading.value = false
  }
}

// 添加banner图，图片懒加载,12.15先去除
const bannersImages = ref([])

const getBanners = async () => {
  try {
    const { result, status } = await useRequest.get(
      '/java/advertise/getBanners',
      {
        abroadType: 'DOMESTIC', // 考虑h5单独剥离，写固定值
        type: 5, // 战术板
        sysType: 2,
      }
    )
    if (status === 'success') {
      bannersImages.value = result || []
    }
  } catch (error) {
    console.error('获取banner图失败:', error)
  }
}

// 组件挂载时初始化数据
onMounted(() => {
  // 检查URL参数中的tab值
  const tabParam = route.query.tab

  if (tabParam) {
    isQuery.value = true
    // 映射URL参数到对应的tab值
    const tabMap = {
      football: 'jz',
      tennis: 'r9',
      fourteen: '14c',
    }
    const targetTab = tabMap[tabParam as keyof typeof tabMap]

    if (targetTab) {
      currentTab.value = targetTab
    }
  }
  fetchMatchData()
  // 获取banners
  // getBanners();
})

// 人民币符号
const rmbSymbol = (amount: number) => {
  if (!amount) return '0.00'

  return new Intl.NumberFormat('zh-CN', {
    style: 'decimal', // ← 关键
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount))
}

// 处理banner点击事件
const handleBannerClick = (item: any) => {
  if (item.matchUrl) {
    window.open(item.matchUrl, '_blank')
  }
}
</script>

<style lang="less" scoped>
//  ==================banner轮播 ==============
.van-swipe {
  height: 380px;
}

:deep(.van-nav-bar) {
  background-color: #ffffff;
}

.van-swipe-item {
  img {
    height: 100%;
    object-fit: cover;
    margin: auto;
  }
}

//  ==================banner轮播 ==============

.tactical-board-container {
  min-height: 100vh;
  padding-bottom: 1.8rem; // 为底部操作栏留出空间
  // background-color: #f5f5f5;
  .main-content {
    margin-top: -88px;
  }
}

/* 头部样式 */
.tactical-board-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 30px;
  background-color: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
  height: 114px;

  border-radius: 14px 14px 0 0;
}

.header-tabs {
  display: flex;
}

.history-btn {
  padding: 0 !important;
  width: 155px;
  height: 60px;
  border-radius: 20px;
  font-size: 26px;
}

/* 内容区样式 */
.content-area {
  margin-bottom: 20px;
}

.date-header {
  display: flex;
  // justify-content: space-between;
  align-items: center;
  padding: 0.1rem 0.16rem;
  margin-bottom: 1px;
  cursor: pointer;
}

.date-title {
  font-size: 0.14rem;
  // font-weight: bold;
  color: #585858;
  margin-right: 0.06rem;
}

.match-count {
  font-size: 14px;
  color: #999;
  margin-left: 10px;
}

.date-content {
  background-color: #fff;
}

.match-left {
  flex: 1.5;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.match-center {
  flex: 8.5;
}
.match-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.match-league {
  font-size: 0.12rem;
  color: #b5b500;
  // margin-bottom: 8px;
}

.match-teams {
  // width: calc(100% - 0.3rem);
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 0.01rem;
  margin-left: 0.3rem;
  font-weight: 500;
  gap: 16px;
  &-center {
    margin-left: 0;
  }
}

.checkbox-group {
  width: 100%;
}

.result-checkbox {
  margin-bottom: 8px;
}

.checkbox-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 8px 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.team-name {
  // width: calc(50% - 0.65rem);
  // max-width: 50%;
  font-size: 0.13rem;
  color: #333;
  // 超过隐藏
  // overflow: hidden;
  // text-overflow: ellipsis;
  // white-space: nowrap;
}
.team-name-home {
  text-align: left;
}
.team-name-away {
  text-align: right;
}

.odds-value {
  font-size: 0.16rem;
  // color: #f56c6c;
}

.vs {
  width: 32px;
  height: 32px;
  background: url('~/assets/h5/vs.png') no-repeat center center / 100% 100%;
}

.match-time {
  font-size: 0.12rem;
  color: #585858;
}
.match-left-bot {
  font-size: 0.12rem;
  color: #1c69ff;
  margin-top: 0.03rem;
}
/* 赔率样式 */
.odds-section {
  margin-bottom: 0.015rem;
}

.odds-row {
  display: flex;
  align-items: center;
  margin-bottom: 0.01rem;
}

.odds-label-tag {
  width: 0.23rem;
  height: 0.23rem;
  line-height: 0.23rem;
  text-align: center;
  font-weight: bold;
  margin-right: 0.01rem;
  border-radius: 100%;
  margin-right: 0.05rem;
}
.odds-label-tag-top {
  color: #585858;
  background-color: #ebebeb;
}
.odds-label-tag-bot {
  color: #e32222;
  background-color: #ffe4dc;
}

.odds-row-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid #c6c6c6;
  .odds-item-disabled {
    background-color: #f5f5f5;
  }
}
.odds-item {
  display: flex;
  align-items: center;
  justify-content: center;
  // text-align: center;
  padding: 0.05rem;
  // background-color: #f5f5f5;
  // border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-right: 1px solid #c6c6c6;
  gap: 0.05rem;
  box-sizing: border-box;
  color: #585858;
  position: relative;
}
.odds-item:last-child {
  border-right: none;
}
.odds-item.selected {
  background-color: #dc3223;
  color: #fff !important;
}

.odds-label {
  font-size: 0.14rem;
}

.odds-value {
  font-size: 0.14rem;
}
.odds-row-grid.single-select-border {
  border: 1px solid #c6c6c6;
  z-index: 1;
}
.odds-row-grid.single-select-border .odds-item {
  border: 1px solid #e32222;
  z-index: 1;
}

/* 修复相邻边框重叠问题 */
.odds-row-grid {
  position: relative;
}

.odds-row-grid.single-select-border .odds-item:nth-child(2),
.odds-row-grid.single-select-border .odds-item:nth-child(3) {
  border-left: 1px solid transparent;
}

.odds-row-grid.single-select-border
  .odds-item:first-child.single-select-border {
  border-left: 1px solid #e32222;
}

.odds-row-grid.single-select-border .odds-item:last-child.single-select-border {
  border-right: 1px solid #e32222;
}
/* 单选标识样式 */
.single-select-badge {
  position: absolute;
  top: -0.05rem;
  left: -0.05rem;
  padding: 0.01rem 0.03rem;
  z-index: 1;
  img {
    width: 0.2rem;
    // height: .2rem;
  }
}
/* 结果样式 */
.result-section {
  margin-bottom: 0.15rem;
  border: 1px solid #a8a8a8; /* 保持外边框 */
  padding: 0; /* 移除内边距 */
  background-color: #fff;
  .result-grid-horizontal {
    display: flex;
    gap: 0; /* 移除gap */
    margin-bottom: 0;
  }
  .result-option {
    flex: 1;
    display: flex;
    align-items: center;
    // padding: 10px;
    // background-color: #f5f5f5;
    border-right: 1px solid #a8a8a8;
    cursor: pointer;
    transition: all 0.3s ease;
    box-sizing: border-box;
    font-size: 0.14rem;
    color: #585858;
    text-align: center;
    padding: 0.05rem;
    .result-option-text,
    .result-option-value {
      width: 0.35rem;
      max-width: 0.35rem;
      text-align: left;
      // 超过隐藏
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    &:last-child {
      border-right: none;
    }
    &.selected {
      background-color: #fff;
      background-color: #e32222; /* 与竞足样式一致的红色边框 */
      color: #fff;
      /* 确保选中状态下边框正确显示，避免与相邻元素边框叠加 */
      position: relative;
      z-index: 1;
      & .odds-value {
        color: #e32222;
      }
    }
  }
}

/* 操作区样式 */
.action-section {
  display: flex;
  justify-content: center;
  position: relative;
  width: calc(100% - 0.3rem);
  margin-left: 0.29rem;
  border: 1px solid #c6c6c6;
  color: #585858;
  font-size: 0.14rem;
  &.selected {
    border: 1px solid #dc3223;
    color: #dc3223;
    overflow: hidden;
  }
  img {
    width: 0.2rem;
    height: 0.2rem;
    position: absolute;
    bottom: 0;
    right: 0;
  }
}

.note-section {
  display: flex;
  justify-content: flex-end;
  width: 0.24rem;
  height: 0.24rem;
  position: relative;
  z-index: 10;
  pointer-events: auto;

  img {
    width: 100%;
    height: 100%;
    cursor: pointer;
    pointer-events: auto;
  }
}

/* 底部操作区样式 */
.bottom-action {
  position: fixed;
  left: 0;
  right: 0;
  // padding: 10px 20px;
  // box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 99;
}

.bottom-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding: 0.16rem;
  .left-info p {
    font-size: 0.14rem;
    color: #2d2d2d;
    border-radius: 20px;
    border: 1px solid #e32222;
    color: #2d2d2d;
    &:nth-child(2) {
      background-color: #fff;
    }
    span {
      padding: 6px 16px;
      color: #dc3223;
      display: inline-block;
    }
    &.selected-series {
      border: 0;
    }
    &.more-play-count {
      border: 1px solid #e32222;
      color: #e32222;
    }
  }
}
.bottom-wrap {
  display: flex;
  align-items: center;
  img {
    width: 0.2rem;
    height: 0.2rem;
  }
}
.left-info {
  display: flex;
  gap: 0.12rem;
}

.clear-btn {
  width: 0.5rem;
  padding: 0 20px 0 48px;
  color: #f56c6c;
  cursor: pointer;
}

.multiplier-section {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.14rem;
  img {
    width: 0.2rem;
    height: 0.2rem;
  }
}

.multiplier-value {
  font-size: 0.16rem;
  font-weight: bold;
  width: 0.28rem;
  height: 0.28rem;
  line-height: 0.28rem;
  border-radius: 16px;
  text-align: center;
  border: 1px solid #e32222;
  color: #dc3223;
}

.bottom-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bet-info {
  flex: 1;
  display: flex;
  align-items: center;
  font-size: 0.14rem;
  color: #e32222;
  .clear-btn {
    width: 0.2rem;
    height: 0.2rem;
    img {
      width: 0.2rem;
      height: 0.2rem;
    }
  }
  .bet-info-content {
    display: flex;
    flex-direction: column;
  }
}

.bottom-simple {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 笔记弹窗样式 */
.note-popup {
  padding: 20px;
}

.note-popup h3 {
  margin: 0 0 20px 0;
  text-align: center;
  font-size: 26px;
}

.note-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.note-actions .van-button {
  flex: 1;
}

/* 加载样式 */
.loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: calc(100% - 118px);
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 9999;
  &.loading_createplan {
    background-color: rgba(255, 255, 255, 0.45);
  }
}

.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}
.custom-popup {
  // padding: 0.1rem;
  .popup-header {
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e0e0e0;
    color: #2d2d2d;
    font-size: 0.16rem;
    padding: 0.08rem;
    p {
      flex: 1;
      text-align: center;
    }
    .cross-icon {
      width: 0.2rem;
      height: 0.2rem;
      line-height: 0.2rem;
      text-align: center;
    }
  }
  .more-title {
    font-size: 0.14rem;
    color: #2d2d2d;
    text-align: center;
  }
  .button-row,
  .flex-row {
    gap: 0.08rem;
    padding: 0.08rem 0.16rem;
    flex-wrap: wrap;
    .btn-item {
      min-width: 0.64rem;
      color: #969696;
      background: #f5f5f8;
      border-radius: 20px;
      font-size: 32px;
      padding: 14px 42px;
      &.selected {
        border: 0;
        background: #dc3223;
        border-radius: 20px;
        color: #fff;
      }
    }
  }
  .popup-footer {
    display: flex;
    justify-content: space-evenly;
    padding: 0.08rem 0.16rem 0.16rem;
    margin-top: 200px;
    .btn {
      width: 180px;
      height: 80px;
      border-radius: 20px;
      line-height: 80px;
      text-align: center;
      font-size: 32px;

      &-on {
        background: #f4f4f4;
        color: #2d2d2d;
        border-radius: 20px;
      }
      &-off {
        background: #dc3223;
        color: #fff;
        border-radius: 20px;
      }
    }
  }
}
</style>
