<template>
  <div class="match-result common_new_bg">
    <NavBar :title="$t('赛果大厅')">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <!-- 导航标签 -->
    <div class="tab-container">
      <div
        class="tab-item"
        :class="{ active: activeTab === 0 }"
        @click="activeTab = 0"
      >
        <img
          :src="
            activeTab === 0
              ? 'https://file.okayscore.com/icon/UI_home_JCball_icon2_2.png'
              : 'https://file.okayscore.com/icon/UI_home_JCball_icon2_1.png'
          "
          alt=""
        />
        <p>竞彩足球</p>
      </div>
      <div
        class="tab-item"
        :class="{ active: activeTab === 1 }"
        @click="activeTab = 1"
      >
        <img
          :src="
            activeTab === 1
              ? 'https://file.okayscore.com/icon/UI_home_JCball_icon1_2.png'
              : 'https://file.okayscore.com/icon/UI_home_JCball_icon1.png'
          "
          alt=""
        />
        <p>任九|14场</p>
      </div>
    </div>

    <!-- 根据当前标签显示不同内容 -->
    <template v-if="activeTab === 0">
      <!-- 竞彩足球内容（日期选择栏 + 赛事列表） -->
      <div class="date-container">
        <!-- <van-icon name="arrow-left" class="date-arrow" @click="prevDate" /> -->
        <div
          v-for="(date, index) in dateList"
          :key="index"
          :class="['date-item', { active: currentDate === date.dateStr }]"
          @click="currentDate = date.dateStr"
        >
          <!-- <div class="date-week">{{ date.week }}</div> -->
          <div class="date-day">{{ date.dateStr }}</div>
        </div>
        <!-- <van-icon name="arrow-right" class="date-arrow" @click="nextDate" /> -->
      </div>

      <div v-if="footballLoading" class="loading-container">
        <div class="no-data">
          <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
          <div class="no-data-text">加载中...</div>
        </div>
      </div>

      <div v-else-if="filteredMatches.length === 0" class="empty-container">
          <div class="no-data">
            <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
            <div class="no-data-text">暂无赛事数据</div>
          </div>
      </div>

      <div v-else class="match-list">
        <div
        v-for="(match, index) in filteredMatches"
        :key="match.matchId"
        class="match-item"
      >
        <div class="match-header">
          <span class="match-league">{{ match.comp }}</span>
        </div>
        <div class="match-content flex-x-between flex-center">
          <!-- <div class="match-time">{{ formatMatchTime(match.matchTime) }}</div> -->
          <div class="match-time">{{ match.matchNum }}</div>
          <div class="match-teams">
            <div class="team home-team">{{ match.home }}</div>
            <div class="score-container">
              <!-- <span class="home-score">{{ match.homeScore }}</span>
              <span class="score-separator">:</span>
              <span class="away-score">{{ match.awatScore }}</span> -->
              <p>{{ getBfScore(match.bf) }}</p>
              <p
                v-if="
                  match.halfHomeScore !== null && match.halfAwayScore !== null
                "
                class="half-time"
                >({{ match.halfHomeScore }}:{{ match.halfAwayScore }})</p
              >
            </div>
            <div class="team away-team">{{ match.away }}</div>
          </div>
        </div>

        <div class="odds-grid">
          <div class="odds-column">
            <div class="odds-title">胜平负</div>
            <div class="odds-result">{{ match.spfResult || "-" }}</div>
            <div class="odds-value">{{ match.spfOdds || "-" }}</div>
          </div>
          <div class="odds-column">
            <div class="odds-title">
              让球（{{ match.letBallNumber || "-" }}）
            </div>
            <div class="odds-result">{{ match.rqResult || "-" }}</div>
            <div class="odds-value">{{ match.rqOdds || "-" }}</div>
          </div>
          <div class="odds-column">
            <div class="odds-title">比分</div>
            <div class="odds-result">{{ match.bfResult || "-" }}</div>
            <div class="odds-value">{{ match.bfOdds || "-" }}</div>
          </div>
          <div class="odds-column">
            <div class="odds-title">总进球</div>
            <div class="odds-result">{{ match.jqResult || "-" }}</div>
            <div class="odds-value">{{ match.jqOdds || "-" }}</div>
          </div>
          <div class="odds-column">
            <div class="odds-title">半全场</div>
            <div class="odds-result">{{ match.bqcResult || "-" }}</div>
            <div class="odds-value">{{ match.bqcOdds || "-" }}</div>
          </div>
        </div>
      </div>
      </div>
    </template>

    <!-- 任九14场内容保持不变 -->
    <template v-else>
      <!-- 任九14场内容 -->
      <div v-if="renjiuLoading" class="loading-container">
        <div class="no-data">
          <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
          <div class="no-data-text">加载中...</div>
        </div>
      </div>

      <div v-else-if="renjiuIssues.length === 0" class="empty-container">
        <div class="no-data">
              <img class="no-data-img" src="~/assets/h5/404.png" alt="" />
              <div class="no-data-text">暂无赛事数据</div>
            </div>
        </div>

      <div v-else class="renjiu-list">
        <div
          v-for="(issue, index) in renjiuIssues"
          :key="index"
          class="issue-item"
        >
          <div class="issue-number">
            <p>{{ issue.issue }}期</p>
            <div class="issue-bj"></div>
          </div>
          <div class="numbers-grid">
            <!-- 根据result字符串分割并显示结果 -->
            <span
              v-for="(num, i) in issue.result.split(',')"
              :key="i"
              :class="['number-ball', { special: isSpecialNumber(Number(num)) }]"
              @click="handleNumberClick(issue.issue)"
            >
              {{ num }}
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
<script setup lang="ts">
const router = useRouter();
// 标签切换状态
const activeTab = ref(0); // 0: 竞彩足球, 1: 任九14场
// 竞彩足球赛事数据类型定义
interface FootballMatch {
  away: string;
  bf: any;
  udt: string;
  jq: any;
  zcType: number;
  halfHomeScore: number | null;
  result: any;
  matchStatus: string;
  halfAwayScore: number | null;
  id: number;
  homeId: number;
  matchId: number;
  comp: string;
  awatScore: number;
  homeScore: number;
  resultId: number;
  issue: number;
  spf: any;
  awayId: number;
  matchTime: number;
  home: string;
  winTeam: number;
  cdt: string;
  matchNum: number;
  bqc: any;
  rq: any;
  // 新增结果字段
  spfResult?: string;
  rqResult?: string;
  bfResult?: string;
  jqResult?: string;
  bqcResult?: string;
  // 新增赔率字段
  spfOdds?: string;
  rqOdds?: string;
  bfOdds?: string;
  jqOdds?: string;
  bqcOdds?: string;
  // 新增让球数字段
  letBallNumber?: string;
}
// 任九14场数据类型定义
interface RenjiuIssue {
  issue: number;
  result: string;
}
// 竞彩足球赛事数据
// const footballMatches = ref([]) as any;
const footballMatches = ref<FootballMatch[]>([]);
const footballLoading = ref(false);
// 日期相关（仅用于竞彩足球标签）
const generateDateList = () => {
  const dates = [];
  const today = new Date();

  // 先添加今天的日期，显示为"今天"
  dates.push({
    dateObj: new Date(today),
    week: `周${["日", "一", "二", "三", "四", "五", "六"][today.getDay()]}`,
    dateStr: "今天",
    isToday: true,
  });

  // 生成包含今天往前数7天的日期列表（不包含今天）
  for (let i = 1; i <= 6; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    // const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    // const week = `周${weekDays[date.getDay()]}`;
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dateStr = `${month}-${day}`;

    dates.push({
      dateObj: date,
      // week,
      dateStr,
      isToday: false,
    });
  }

  return dates;
};

const dateList = ref(generateDateList());
// 修复currentDate的定义方式，确保它直接存储字符串值
const getDefaultDate = () => {
  // 检查dateList中是否有第二天（昨天的日期）
  if (dateList.value && dateList.value.length > 1) {
    return dateList.value[1].dateStr;
  }
  // 如果没有，回退到今天
  const todayItem = dateList.value.find((d) => d.isToday);
  return todayItem ? todayItem.dateStr : "";
};

// 使用函数的返回值作为ref的初始值，而不是函数本身
const currentDate = ref(getDefaultDate());

// 格式化时间戳为可读时间
const formatMatchTime = (timestamp: any) => {
  if (!timestamp) return "";
  const date = new Date(timestamp * 1000);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
};

// 根据选中的日期过滤赛事
const filteredMatches = computed(() => {
  return footballMatches.value;
});

const getFootballData = async () => {
  try {
    footballLoading.value = true;

    console.log("currentDate.value", currentDate.value);
    // 处理日期格式，将日期转换为issue参数
    let issue;
    if (currentDate.value === "今天") {
      // 今天的日期
      const today = new Date();
      const year = today.getFullYear().toString().slice(-2);
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      issue = `${year}${month}${day}`;
    } else {
      // 其他日期格式：月-日
      const [month, day] = currentDate.value.split("-");
      const paddedMonth = String(month).padStart(2, "0");
      const paddedDay = String(day).padStart(2, "0");
      // 获取当前年份的后两位
      const year = new Date().getFullYear().toString().slice(-2);
      issue = `${year}${paddedMonth}${paddedDay}`;
    }

    const { result } = await useRequest.get(`/java/match-draw-jz/list`, {
      issue: Number(issue),
    });
    // "spf": "",  //足球胜平负，顺序：结果,赔率；结果：3-主胜、1-平、0-客胜，*代表无效比赛，sp为空
    // "rq": "",   //足球让球胜平负，顺序：让球,结果,赔率；结果：3-主胜、1-平、0-客胜，*代表无效比赛，sp为空
    // "bf": "",   //足球比分（-1:-A ：负其他；-1:-H：胜其它；-1:-D：平其它），顺序：结果,赔率，结果为*代表无效比赛，sp为空
    // "jq": "",   //足球进球，顺序：结果,赔率，结果为*代表无效比赛，sp为空
    // "bqc": "",  //足球半全场，顺序：半场结果,全场结果,赔率；结果：3-主胜、1-平、0-客胜，*代表无效比赛，sp为空
    //bf: "1:0,6.50"
    // bqc:"1,3,3.80"
    // jq: "1,4.70"
    // rq: "-1,1,3.15"
    // spf: "3,1.37"

    // 处理返回的数据，根据注释规则格式化结果
    const processedMatches = result.map((match: any) => {
      // 深拷贝对象以避免修改原始数据
      const processed = { ...match };

      // 1. 处理胜平负结果
      if (match.spf && match.spf !== "*") {
        const [resultStr, odds] = match.spf.split(",");
        processed.spfOdds = odds || "-";
        switch (resultStr) {
          case "3":
            processed.spfResult = "胜";
            break;
          case "1":
            processed.spfResult = "平";
            break;
          case "0":
            processed.spfResult = "负";
            break;
          default:
            processed.spfResult = "-";
        }
      } else {
        processed.spfResult = "-";
        processed.spfOdds = "-";
      }

      // 2. 处理让球胜平负结果
      if (match.rq && match.rq !== "*") {
        const [letBall, resultStr, odds] = match.rq.split(",");
        processed.letBallNumber = letBall;
        processed.rqOdds = odds || "-";
        let resultText = "";
        switch (resultStr) {
          case "3":
            resultText = "胜";
            break;
          case "1":
            resultText = "平";
            break;
          case "0":
            resultText = "负";
            break;
          default:
            resultText = "-";
        }
        processed.rqResult = `${resultText}`;
      } else {
        processed.rqResult = "-";
        processed.rqOdds = "-";
        processed.letBallNumber = "-";
      }

      // 3. 处理比分结果
      if (match.bf && match.bf !== "*") {
        const [resultStr, odds] = match.bf.split(",");
        processed.bfOdds = odds || "-";
        processed.bfResult = resultStr;
      } else {
        processed.bfResult = "-";
        processed.bfOdds = "-";
      }

      // 4. 处理总进球结果
      if (match.jq && match.jq !== "*") {
        const [resultStr, odds] = match.jq.split(",");
        processed.jqOdds = odds || "-";
        processed.jqResult = resultStr;
      } else {
        processed.jqResult = "-";
        processed.jqOdds = "-";
      }

      // 5. 处理半全场结果
      if (match.bqc && match.bqc !== "*") {
        const [halfResult, fullResult, odds] = match.bqc.split(",");
        processed.bqcOdds = odds || "-";
        const convertResult = (result: string) => {
          switch (result) {
            case "3":
              return "胜";
            case "1":
              return "平";
            case "0":
              return "负";
            default:
              return "-";
          }
        };
        processed.bqcResult = `${convertResult(halfResult)}${convertResult(
          fullResult
        )}`;
      } else {
        processed.bqcResult = "-";
        processed.bqcOdds = "-";
      }
      return processed;
    });

    footballMatches.value = processedMatches;
    console.log("footballMatches.value", footballMatches.value);
  } catch (error) {
    showToast({
      message: "网络错误，请稍后重试",
      duration: 2000,
    });
    console.error("获取竞彩足球数据失败：", error);
  } finally {
    footballLoading.value = false;
  }
};
const getBfScore = (bf: string): string => {
  if (!bf || bf === "*") return "-";
  // 从bf字段中提取比分部分（逗号前的部分）
  const scorePart = bf.split(",")[0];
  return formatScoreForDisplay(scorePart);
};

const formatScoreForDisplay = (score: string): string => {
  // 处理特殊情况
  if (score === "1:-A") {
    return "负其他";
  } else if (score === "-1:-H") {
    return "胜其它";
  } else if (score === "-1:-D") {
    return "平其它";
  }
  // 正常情况直接返回比分
  return score;
};

// 任九14场数据
const renjiuIssues = ref<RenjiuIssue[]>([]);
const renjiuLoading = ref(false);

// 判断是否为特殊号码（用于样式区分）
const isSpecialNumber = (num) => {
  return [7, 10, 11, 19, 23, 30].includes(num);
};

// 接口：127.0.0.1:8081/match-draw-14/list?zcType=1
const getRenjiuData = async () => {
  try {
    renjiuLoading.value = true;

    const { result } = await useRequest.get(`/java/match-draw-14/list`);

    console.log("renjiu result", result);

    renjiuIssues.value = result;
  } catch (error) {
    showToast({
      message: "网络错误，请稍后重试",
      duration: 2000,
    });
    console.error("获取任九/14场数据失败：", error);
  } finally {
    renjiuLoading.value = false;
  }
};

const handleNumberClick = (issue: any) => {
  // router.push({ path: `/match-result/detail/${num}` });
  router.push({ path: `/match-result/${issue}` });
};

// 监听标签切换
watch(activeTab, (newTab) => {
  if (newTab === 0) {
    getFootballData();
  } else {
    getRenjiuData();
  }
});

// 监听日期变化（仅竞彩足球）
watch(currentDate, () => {
  if (activeTab.value === 0) {
    getFootballData();
  }
});

onMounted(() => {
  // 组件初始化时加载数据
  getFootballData();
});
</script>
<style scoped lang="less">
.match-result {
  min-height: 100vh;
  :deep(.van-nav-bar) {
    background-color: #FAE8E8;
  }
}
/* 标签样式 */
.tab-container {
  display: flex;
  padding: 0.1rem 0.26rem;  
  border-bottom: 1px solid #f5f5f5;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 0.08rem 0;
  border-radius: 8px;
  font-size: 0.16rem;
  margin: 0 0.28rem;
  cursor: pointer;
  transition: all 0.3s;
  background: #f4f4f4;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8b898a;
  img {
    width: 0.2rem;
    margin-right: 0.04rem;
  }
}

.tab-item.active {
  background-color: #DC3223;
  color: white;
}

/* 日期选择样式 */
.date-container {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.04rem;
  padding: 0.08rem 0.12rem;  
  border-top: 1px solid #ffffff;
  border-bottom: 1px solid #ffffff;
  .date-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.04rem;
    border-radius: 6px;
    background-color: #f3f3f3;
    cursor: pointer;
    color: #808080;
    font-size: 0.13rem;
    &.active {
      background-color: #DC3223;
      color: white;
    }
  }
}
/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: #999;
}

.loading-spinner {
  width: 0.3rem;
  height: 0.3rem;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 0.1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 空状态样式 */
.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  color: #999;
}

/* 赛事项样式 */
.match-list {
  padding-top: 0.1rem;
}

.match-item {
  background: #ffffff;
  border-radius: 8px;
  padding: 0.1rem 0.14rem 0.1rem;
  width: 93%;
  margin: 0 auto 0.12rem;
  border-radius: 30px;
  .match-header {
    display: flex;
    flex-direction: column;
    color: #2c2c2c;
    font-size: 0.14rem;
    font-weight: 500;
  }
  .match-time {
    font-size: 0.14rem;
    color: #565656;
  }
  .match-teams {
    display: flex;
   // align-items: center;
    font-weight: 500;
  }
  .team {
    flex: 1;
    font-size: 0.14rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #2d2d2d;
  }
  .home-team {
    text-align: right;
    padding-right: 0.06rem;
  }
  .away-team {
    padding-left: 0.06rem;
  }
  .score-container {
    display: flex;
    align-items: center;
    color: #e51626;
  }

  .half-time {
    color: #8d8d8d;
    margin-left: 0.02rem;
  }
  .odds-grid {
    display: flex;
    border: 1px solid #efefef;
    margin-top: 0.04rem;
  }

  .odds-column {
    flex: 1;
    text-align: center;
  }

  .odds-title {
    font-size: 0.12rem;
    line-height: 0.3rem;
    color: #5f5f5f;
    background: #f8f8f8;
  }

  .odds-value {
    font-size: 0.12rem;
    color: #2d2d2d;
    line-height: 0.3rem;
  }
  .odds-result {
    font-size: 0.12rem;
    color: #cb2726;
    line-height: 0.3rem;
  }
}

/* 任九14场样式 */
.renjiu-list {
  padding: 0.08rem 0;
  .issue-item {
    // background: linear-gradient(180deg, #FFEEEE 0%, #FFFFFF 100%);
    padding: 0 0.12rem 0.1rem;
    margin: 0 auto 0.08rem;
    border-radius: 30px;
    width: 93%;
    background-color: #ffffff;
  }
  .issue-number {
    color: #2d2d2d;
    font-size: 0.14rem;
    font-weight: 500;
    padding: 0.08rem 0;
    .issue-bj {
      width: 0.4rem;
      height: 0.06rem;
      background: linear-gradient(
        to right,
        #ff9899 0%,
        #ffdddd 30%,
        #fffdfd 100%
      );
      border-radius: 25px;
      margin-top: -0.08rem;
      margin-left: -0.06rem;
    }
  }
  .numbers-grid {
    display: grid;
    grid-template-columns: repeat(14, 1fr);
    gap: 0.032rem;
  }
  .number-ball {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 0.3rem;
    border-radius: 5px;
    background-color: #ffe4dc;
    color: #e32222;
    font-size: 0.14rem;
    font-weight: 500;
  }
}

:deep(.van-nav-bar__content) {
  
  .van-nav-bar__left {
    left: 0.1rem;
  }
}
</style>
