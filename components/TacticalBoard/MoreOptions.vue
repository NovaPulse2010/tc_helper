<template>
  <div class="domeBox">
    <!-- 顶部：球队信息 -->
    <div class="top">
      <div class="text">
        {{ matchInfo?.home || '主队' }}VS{{ matchInfo?.away || '客队' }}
      </div>
    </div>
    <div class="box">
      <!-- 1. 胜平负/让球 -->
      <div class="content">
        <div class="title">胜平负/让球</div>
        <div class="tabBoxList">
          <table border="1">
            <tbody>
              <tr
                class="spf"
                v-for="(handicap, index) in handicaps"
                :key="index"
              >
                <td>
                  <div
                    v-if="index === 0 && matchInfo.spfSingle"
                    class="single-select-badge"
                  >
                    <img
                      src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                      alt=""
                    />
                  </div>
                  <div
                    v-if="index === 1 && matchInfo.rqSingle"
                    class="single-select-badge"
                  >
                    <img
                      src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                      alt=""
                    />
                  </div>
                  <div
                    class="tbbox"
                    :class="{ color0: index === 0, color1: index === 1 }"
                  >
                    {{ handicap.value }}
                  </div>
                </td>
                <td
                  v-for="option in ['win', 'draw', 'lose']"
                  :key="option"
                  :class="[
                    'tbbox',
                    {
                      'odds-available': isOddsAvailable(
                        getLiveOdds(handicap.value, option)
                      ),
                    },
                    {
                      selected: getIsSelected(option, index === 1),
                    },
                    { color0: index === 0 },
                    { color1: index === 1 },
                  ]"
                  @click="handleOddsClick(option, index === 1)"
                >
                  <div class="text">{{ getOptionText(option) }}</div>
                  <div class="text">
                    {{ getLiveOdds(handicap.value, option) }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. 比分（单关） -->
      <div class="content">
        <div class="title">比分</div>
        <div class="tabBoxList">
          <table border="1">
            <template
              v-for="(scoreType, typeIndex) in scoreTypes"
              :key="typeIndex"
            >
              <tbody>
                <tr
                  class="bf"
                  v-for="(row, rowIndex) in scoreType.rows"
                  :key="rowIndex"
                >
                  <td
                    v-if="rowIndex === 0"
                    :rowspan="scoreType.rows.length"
                    :class="[scoreType.className]"
                  >
                    <div>{{ scoreType.name }}</div>
                  </td>
                  <td
                    v-for="(score, colIndex) in row"
                    :key="colIndex"
                    :class="[
                      'tab2',
                      {
                        selected: isScoreSelected(scoreType.key, score.name),
                      },
                      {
                        odds_available: isOddsAvailable(
                          getLiveScoreOdds(scoreType.key, score.name)
                        ),
                      },
                    ]"
                    @click="handleScoreClick(scoreType.key, score.name)"
                  >
                    <div
                      v-if="
                        typeIndex === 0 &&
                        rowIndex === 0 &&
                        colIndex === 0 &&
                        matchInfo.bfSingle
                      "
                      class="single-select-badge"
                    >
                      <img
                        src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                        alt=""
                      />
                    </div>
                    <div class="text">{{ score.name }}</div>
                    <div class="text">
                      {{ getLiveScoreOdds(scoreType.key, score.name) }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </template>
          </table>
        </div>
      </div>

      <!-- 3. 进球数（单关） -->
      <div class="content">
        <div class="title">进球数</div>
        <div class="tabBoxList">
          <table border="1">
            <tbody>
              <tr
                class="jq"
                v-for="(row, rowIndex) in goalCountRows"
                :key="rowIndex"
              >
                <td
                  v-for="(goal, colIndex) in row"
                  :key="colIndex"
                  :class="[
                    'tab2',
                    {
                      selected: isGoalCountSelected(goal.number),
                    },
                    {
                      odds_available: isOddsAvailable(
                        getLiveGoalCountOdds(goal.number)
                      ),
                    },
                  ]"
                  @click="handleGoalCountClick(goal.number)"
                >
                  <div
                    v-if="
                      rowIndex === 0 && colIndex === 0 && matchInfo.jqSingle
                    "
                    class="single-select-badge"
                  >
                    <img
                      src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                      alt=""
                    />
                  </div>
                  <div class="text">{{ goal.number }}</div>
                  <div class="text">
                    {{ getLiveGoalCountOdds(goal.number) }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 4. 半全场（单关） -->
      <div class="content">
        <div class="title">半全场</div>
        <div class="tabBoxList">
          <table border="1">
            <tbody>
              <tr class="bqc">
                <td
                  v-for="(result, index) in halfFullResults.slice(0, 4)"
                  :key="result.key"
                  :class="[
                    'tab2',
                    { selected: isHalfFullSelected(result.key) },
                    {
                      odds_available: isOddsAvailable(
                        getLiveHalfFullOdds(result.key)
                      ),
                    },
                  ]"
                  @click="handleHalfFullClick(result.key)"
                >
                  <div
                    v-if="index === 0 && matchInfo.bqcSingle"
                    class="single-select-badge"
                  >
                    <img
                      src="https://file.okayscore.com/icon/UI_tactical_home_icon02.png"
                      alt=""
                    />
                  </div>
                  <div class="text">{{ result.name }}</div>
                  <div class="text">
                    {{ getLiveHalfFullOdds(result.key) }}
                  </div>
                </td>
                <td
                  rowspan="2"
                  :class="[
                    'tab2',
                    { selected: isHalfFullSelected(halfFullResults[4].key) },
                  ]"
                  @click="handleHalfFullClick(halfFullResults[4].key)"
                >
                  <div class="text">{{ halfFullResults[4].name }}</div>
                  <div class="text">
                    {{ getLiveHalfFullOdds(halfFullResults[4].key) }}
                  </div>
                </td>
              </tr>
              <tr>
                <td
                  v-for="result in halfFullResults.slice(5)"
                  :key="result.key"
                  :class="[
                    'tab2',
                    { selected: isHalfFullSelected(result.key) },
                    {
                      odds_available: isOddsAvailable(
                        getLiveHalfFullOdds(result.key)
                      ),
                    },
                  ]"
                  @click="handleHalfFullClick(result.key)"
                >
                  <div class="text">{{ result.name }}</div>
                  <div class="text">
                    {{ getLiveHalfFullOdds(result.key) }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 底部：确认按钮 -->
    <div class="bottom">
      <div class="anniu" @click="confirmSelection">
        确认（已选{{ totalSelectedOptions }}项）
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

// 定义接口
interface MatchInfo {
  matchId: number
  home: string
  away: string
  spf?: string
  rq?: string
  bf?: string
  jq?: string
  bqc?: string
  spfSingle?: boolean
  rqSingle?: boolean
  bfSingle?: boolean
  jqSingle?: boolean
  bqcSingle?: boolean
}

// 定义props
const props = defineProps<{
  matchInfo: MatchInfo
  selectedOdds: string[]
  selectedResults: string[]
}>()

// 定义emits
const emit = defineEmits<{
  confirm: [data: { selectedOdds: string[]; selectedResults: string[] }]
}>()

// 初始化选中的赔率
const localSelectedOdds = ref<string[]>([...props.selectedOdds])

// 获取让球信息
const handicaps = computed(() => {
  const result = [{ value: '0' }]
  if (props.matchInfo.rq) {
    const rqValue = props.matchInfo.rq.split(',')[0]
    result.push({ value: rqValue })
  }
  return result
})

// 比分类型配置
const scoreTypes = ref([
  {
    key: 'sheng',
    name: '主胜',
    className: 'sheng',
    rows: [
      [
        { name: '1:0' },
        { name: '2:0' },
        { name: '2:1' },
        { name: '3:0' },
        { name: '3:1' },
        { name: '3:2' },
      ],
      [
        { name: '4:0' },
        { name: '4:1' },
        { name: '4:2' },
        { name: '5:0' },
        { name: '5:1' },
        { name: '5:2' },
      ],
      [{ name: '胜其他' }],
    ],
  },
  {
    key: 'ping',
    name: '平局',
    className: 'ping',
    rows: [
      [{ name: '0:0' }, { name: '1:1' }, { name: '2:2' }, { name: '3:3' }],
      [{ name: '平其他' }],
    ],
  },
  {
    key: 'fu',
    name: '主负',
    className: 'fu',
    rows: [
      [
        { name: '0:1' },
        { name: '0:2' },
        { name: '1:2' },
        { name: '0:3' },
        { name: '1:3' },
        { name: '2:3' },
      ],
      [
        { name: '0:4' },
        { name: '1:4' },
        { name: '2:4' },
        { name: '0:5' },
        { name: '1:5' },
        { name: '2:5' },
      ],
      [{ name: '负其他' }],
    ],
  },
])

// 进球数配置
const goalCountRows = ref([
  [{ number: '0球' }, { number: '1球' }, { number: '2球' }, { number: '3球' }],
  [{ number: '4球' }, { number: '5球' }, { number: '6球' }, { number: '7+' }],
])

// 半全场配置
const halfFullResults = ref([
  { key: '33', name: '胜胜' },
  { key: '31', name: '胜平' },
  { key: '30', name: '胜负' },
  { key: '13', name: '平胜' },
  { key: '11', name: '平平' },
  { key: '10', name: '平负' },
  { key: '03', name: '负胜' },
  { key: '01', name: '负平' },
  { key: '00', name: '负负' },
])

// 获取选项文本
const getOptionText = (option: string) => {
  const map = {
    win: '胜',
    draw: '平',
    lose: '负',
  }
  return map[option as keyof typeof map] || option
}

// 获取赔率
const getLiveOdds = (handicap: string, option: string) => {
  if (handicap === '0') {
    // 胜平负赔率
    if (props.matchInfo.spf) {
      const odds = props.matchInfo.spf.split(',')
      const index = option === 'win' ? 0 : option === 'draw' ? 1 : 2
      return odds[index] || '--'
    }
  } else {
    // 让球胜平负赔率
    if (props.matchInfo.rq) {
      const odds = props.matchInfo.rq.split(',')
      const index = option === 'win' ? 1 : option === 'draw' ? 2 : 3
      return odds[index] || '--'
    }
  }
  return '--'
}

// 获取比分赔率
const getLiveScoreOdds = (type: string, name: string) => {
  if (props.matchInfo.bf) {
    const odds = props.matchInfo.bf.split(',')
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
    const index = indexMap[name]
    return index !== undefined ? odds[index] || '--' : '--'
  }
  return '--'
}

// 获取进球数赔率
const getLiveGoalCountOdds = (number: string) => {
  if (props.matchInfo.jq) {
    const odds = props.matchInfo.jq.split(',')
    const indexMap: Record<string, number> = {
      '0球': 0,
      '1球': 1,
      '2球': 2,
      '3球': 3,
      '4球': 4,
      '5球': 5,
      '6球': 6,
      '7+': 7,
    }
    const index = indexMap[number]
    return index !== undefined ? odds[index] || '--' : '--'
  }
  return '--'
}

// 获取半全场赔率
const getLiveHalfFullOdds = (key: string) => {
  if (props.matchInfo.bqc) {
    const odds = props.matchInfo.bqc.split(',')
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
    const index = indexMap[key]
    return index !== undefined ? odds[index] || '--' : '--'
  }
  return '--'
}

// 检查是否选中
const getIsSelected = (option: string, isRq: boolean) => {
  const key = isRq ? `${option}-1` : option
  return localSelectedOdds.value.includes(key)
}

// 检查比分是否选中
const isScoreSelected = (type: string, name: string) => {
  return localSelectedOdds.value.includes(`bf-${name}`)
}

// 检查进球数是否选中
const isGoalCountSelected = (number: string) => {
  const value = number === '7+' ? '7' : number.replace('球', '')
  return localSelectedOdds.value.includes(`jq${value}`)
}

// 检查半全场是否选中
const isHalfFullSelected = (key: string) => {
  return localSelectedOdds.value.includes(`bqc-${key}`)
}
const getPlayType = (key: string): string => {
  if (key === 'win' || key === 'draw' || key === 'lose') {
    return 'spf' // 胜平负
  } else if (key.endsWith('-1')) {
    return 'rq' // 让球胜平负
  } else if (key.startsWith('bf-')) {
    return 'bf' // 比分
  } else if (key.startsWith('jq')) {
    return 'jq' // 进球数
  } else if (key.startsWith('bqc-')) {
    return 'bqc' // 半全场
  }
  return 'unknown'
}

// 然后，添加一个函数来检查是否可以添加新的玩法类型
const canAddNewPlayType = (newKey: string): boolean => {
  // 获取新选项的玩法类型
  const newPlayType = getPlayType(newKey)

  // 检查当前是否已经选择了其他类型的玩法
  for (const odd of localSelectedOdds.value) {
    const existingPlayType = getPlayType(odd)
    if (existingPlayType !== newPlayType) {
      // 如果已经选择了其他类型的玩法，显示提示并返回false
      showToast('每场比赛只能选择一种类型的玩法')
      return false
    }
  }

  return true
}
// 通用的赔率有效性检查函数
const isOddsAvailable = (oddsValue: string): boolean => {
  // 判断赔率值是否有效（不是"--"且不为空）
  return (
    oddsValue !== undefined &&
    oddsValue !== null &&
    oddsValue !== '--' &&
    oddsValue.trim() !== ''
  )
}
// 处理胜平负/让球点击
const handleOddsClick = (option: string, isRq: boolean) => {
  const key = isRq ? `${option}-1` : option
  const index = localSelectedOdds.value.indexOf(key)

  if (index > -1) {
    // 取消选中
    localSelectedOdds.value = localSelectedOdds.value.filter(
      (item) => item !== key
    )
  } else {
    // 检查是否可以添加新的玩法类型
    if (!canAddNewPlayType(key)) {
      return
    }

    // 检查赔率是否有效
    const handicap = isRq ? handicaps.value[1].value : '0'
    const oddsValue = getLiveOdds(handicap, option)
    if (!isOddsAvailable(oddsValue)) {
      return
    }
    // 添加选中
    localSelectedOdds.value = [...localSelectedOdds.value, key]
  }
}

// 处理比分点击
const handleScoreClick = (type: string, name: string) => {
  const key = `bf-${name}`
  const index = localSelectedOdds.value.indexOf(key)

  if (index > -1) {
    // 取消选中
    localSelectedOdds.value = localSelectedOdds.value.filter(
      (item) => item !== key
    )
  } else {
    // 检查是否超过最大选择数
    if (totalSelectedOptions.value > 8) {
      showToast('玩法最多只能选择9项')
      return
    }
    // 检查是否可以添加新的玩法类型
    if (!canAddNewPlayType(key)) {
      return
    }

    // 检查赔率是否有效
    const oddsValue = getLiveScoreOdds(type, name)
    if (!isOddsAvailable(oddsValue)) {
      return
    }
    // 添加选中
    localSelectedOdds.value = [...localSelectedOdds.value, key]
  }
}

// 处理进球数点击
const handleGoalCountClick = (number: string) => {
  const value = number === '7+' ? '7' : number.replace('球', '')
  const key = `jq${value}`
  const index = localSelectedOdds.value.indexOf(key)

  if (index > -1) {
    // 取消选中
    localSelectedOdds.value = localSelectedOdds.value.filter(
      (item) => item !== key
    )
  } else {
    // 检查是否可以添加新的玩法类型
    if (!canAddNewPlayType(key)) {
      return
    }
    // 检查赔率是否有效
    const oddsValue = getLiveGoalCountOdds(number)
    console.log('进球数赔率:', oddsValue)
    if (!isOddsAvailable(oddsValue)) {
      return
    }
    // 添加选中
    localSelectedOdds.value = [...localSelectedOdds.value, key]
  }
}

// 处理半全场点击
const handleHalfFullClick = (key: string) => {
  const fullKey = `bqc-${key}`
  const index = localSelectedOdds.value.indexOf(fullKey)

  if (index > -1) {
    // 取消选中
    localSelectedOdds.value = localSelectedOdds.value.filter(
      (item) => item !== fullKey
    )
  } else {
    // 检查是否可以添加新的玩法类型
    if (!canAddNewPlayType(fullKey)) {
      return
    }
    // 检查赔率是否有效
    const oddsValue = getLiveHalfFullOdds(key)
    if (!isOddsAvailable(oddsValue)) {
      return
    }
    // 添加选中
    localSelectedOdds.value = [...localSelectedOdds.value, fullKey]
  }
}

// 计算总共选中的选项数
const totalSelectedOptions = computed(() => {
  return localSelectedOdds.value.length
})

// 确认选择
const confirmSelection = () => {
  // 发送选中的赔率和结果给父组件，包含当前比赛ID
  emit('confirm', {
    matchId: props.matchInfo.matchId,
    selectedOdds: localSelectedOdds.value,
    selectedResults: props.selectedResults,
    matchInfo: props.matchInfo, // 可选：返回完整的比赛信息
  })
}
</script>

<style scoped lang="less">
/* 基础容器样式 */
.domeBox {
  width: 100%;
  /* padding: 10px; */
  box-sizing: border-box;
  background-color: #fff;
  /* border-radius: 8px; */
  /* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); */
}

/* 顶部球队信息区域 */
.top {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.1rem 0;
  border-bottom: 1px solid #eee;
}

.top .left {
  /* width: 40px; 
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 12px; */
}

.top .text {
  font-size: 0.12rem;
  font-weight: 500;
  color: #333;
}

/* 中间投注区域容器 */
.box {
  /* margin-top: 15px; */
  padding: 0 0.1rem;
}

/* 提示文本样式 */
.topText {
  font-size: 0.14rem;
  color: #666;
  margin-bottom: 0.1rem;
}

/* 内容区块样式 */
.content {
  /* margin-bottom: 20px; */
}

.content .title {
  font-size: 0.14rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 0.01rem;
  padding: 0.05rem 0;
  /* border-bottom: 1px solid #eee; */
}

.content .title .dg {
  font-size: 0.12rem;
  color: #fff;
  background-color: #ff6b6b;
  padding: 2px 5px;
  border-radius: 3px;
  margin-right: 5px;
}

/* 表格容器样式 */
.tabBoxList {
  overflow-x: auto;
}

.tabBoxList table {
  width: 100%;
  border-collapse: collapse;
}

.tabBoxList table td {
  border: 1px solid #eee;
  /* padding: 5px; */
}

/* 投注项样式 */
.tbbox {
  padding: 0.02rem 0.05rem;
  text-align: center;
  cursor: pointer;
  // border-radius: 4px;
  transition: all 0.3s ease;
  color: #585858;
  position: relative;
  font-size: 0.13rem;
}

.tbbox.selected {
  background-color: #dc3223;
  color: #fff;
  // border-radius: 4px;
}
.tbbox.odds_available {
  background-color: #f5f5f5;
}
/* 比分和进球数投注项样式 */
.tab2 {
  // padding: 5px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #585858;
  position: relative;
  font-size: 0.13rem;
}

.tab2.selected {
  background-color: #dc3223;
  color: #fff;
  // border-radius: 4px;
}

.tab2.selected .bfbox {
  border-color: #dc3223;
}

.bfbox .text {
  font-size: 0.13rem;
  color: #333;
  margin: 0.02rem 0;
  transition: all 0.3s ease;
}

.tab2.selected .bfbox .text {
  color: #fff;
}

/* 比分类型单元格样式 */
.sheng {
  background-color: #ffe6e6;
}

.ping {
  background-color: #e6f3ff;
}

.fu {
  background-color: #f0f0f0;
}

/* 底部按钮区域样式 */
.bottom {
  /* /* margin-top: 20px; */
  padding-top: 0.1rem;
  /* border-top: 1px solid #eee; */
}

.anniu {
  width: 2.4rem;
  height: 0.4rem;
  background-color: #dc3223;
  color: #fff;
  font-size: 0.14rem;
  font-weight: 500;
  line-height: 0.4rem;
  text-align: center;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  border: none;
  margin: 0 auto;
}

.anniu:active {
  background-color: #dc3223;
}
.spf,
.bf,
.jq,
.bqc {
  position: relative;
}
/* 单选标识样式 */
.single-select-badge {
  position: absolute;
  top: 0rem;
  left: -0.05rem;
  padding: 0.01rem 0.03rem;
  z-index: 1;
  img {
    width: 0.2rem;
    // height: .2rem;
  }
}
</style>
