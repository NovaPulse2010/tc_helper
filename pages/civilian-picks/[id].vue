<template>
  <NavBar :title="$t('神单')">
    <img
      class="nav_left"
      src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
      alt=""
    />
  </NavBar>
  <van-list
    v-model:loading="loading"
    :finished="finished"
    finished-text="没有更多方案"
    @load="onLoad"
    class="solution-list"
  >
    <!-- 方案项 -->
    <van-cell-group
      inset
      v-for="(solution, index) in solutionList"
      :key="index"
      class="solution-item"
    >
      <!-- 方案包含的赛事列表 -->
      <div class="solution-matches">
        <!-- 赛事列表容器（用于定位展开按钮） -->
        <div class="matches-container">
          <van-cell
            class="match-item"
            v-for="(match, mIndex) in solution.matches"
            :key="mIndex"
            :class="{ 'hidden-match': mIndex >= 4 && !solution.expanded }"
          >
            <template #title>
              <div class="match-info">
                <span class="match-time">{{ match.time }}</span>
                <span class="match-league">{{ match.league }}</span>
              </div>
            </template>
            <template #label>
              <div class="match-teams">
                <p>
                  <van-tag
                    v-if="match.homeTag"
                    class="team-tag"
                    :color="match.tagColor"
                    size="mini"
                  >
                    {{ match.homeTag }}
                  </van-tag>
                  {{ match.homeTeam }} VS {{ match.awayTeam }}
                  <van-tag
                    v-if="match.awayTag"
                    class="team-tag"
                    :color="match.tagColor"
                    size="mini"
                  >
                    {{ match.awayTag }}
                  </van-tag>
                </p>
              </div>
            </template>
          </van-cell>
        </div>
        <div class="solution-price">
          <span class="price-value">{{ solution.price }}</span>
          <span class="price-unit">金币</span>
        </div>
      </div>
    </van-cell-group>
  </van-list>
</template>

<script setup>
import { ref } from "vue";

// 方案列表数据
const solutionList = ref([]);
const loading = ref(false);
const finished = ref(false);

// 数据结构说明：
// - 顶级为方案列表（solutionList）
// - 每个方案包含：专家信息、价格、多场赛事、统计数据等
// - 每场赛事包含：时间、联赛、对阵双方、标签等

// 加载方案数据
const onLoad = () => {
  setTimeout(() => {
    const newSolutions = [
      {
        id: 1001,
        expert: {
          name: "足球分析师老王",
          avatar: "https://picsum.photos/id/64/100/100",
          level: "Lv.8",
          levelColor: "#ff7d00",
        },
        price: 99,
        expanded: false,
        hitRate: "78%",
        recentCount: 10,
        recentHit: 8,
        matches: [
          {
            time: "10-21 20:00",
            league: "英超",
            homeTeam: "曼联",
            awayTeam: "利物浦",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
          {
            time: "10-21 22:00",
            league: "西甲",
            homeTeam: "皇马",
            awayTeam: "巴萨",
            homeTag: "",
            awayTag: "胜",
            tagColor: "#722ed1",
          },
          {
            time: "10-22 00:30",
            league: "德甲",
            homeTeam: "拜仁",
            awayTeam: "多特蒙德",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
          {
            time: "10-22 02:45",
            league: "意甲",
            homeTeam: "尤文图斯",
            awayTeam: "AC米兰",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
          {
            time: "10-22 15:00",
            league: "中超",
            homeTeam: "上海海港",
            awayTeam: "山东泰山",
            homeTag: "",
            awayTag: "胜",
            tagColor: "#722ed1",
          },
          {
            time: "10-22 19:35",
            league: "中超",
            homeTeam: "北京国安",
            awayTeam: "广州队",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
        ],
      },
      {
        id: 1002,
        expert: {
          name: "篮球预测师小李",
          avatar: "https://picsum.photos/id/91/100/100",
          level: "Lv.6",
          levelColor: "#0fc6c2",
        },
        price: 68,
        expanded: false,
        hitRate: "65%",
        recentCount: 10,
        recentHit: 6,
        matches: [
          {
            time: "10-21 08:00",
            league: "NBA",
            homeTeam: "湖人",
            awayTeam: "勇士",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
          {
            time: "10-21 09:30",
            league: "NBA",
            homeTeam: "篮网",
            awayTeam: "凯尔特人",
            homeTag: "",
            awayTag: "胜",
            tagColor: "#722ed1",
          },
          {
            time: "10-21 10:00",
            league: "NBA",
            homeTeam: "太阳",
            awayTeam: "掘金",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
          {
            time: "10-22 07:00",
            league: "NBA",
            homeTeam: "雄鹿",
            awayTeam: "热火",
            homeTag: "胜",
            awayTag: "",
            tagColor: "#722ed1",
          },
        ],
      },
    ];

    solutionList.value.push(...newSolutions);
    loading.value = false;

    // 加载3页后停止
    if (solutionList.value.length >= 6) {
      finished.value = true;
    }
  }, 1000);
};

// 初始化加载
onLoad();
</script>

<style scoped lang="scss">
:deep(.van-cell) {
  &::after {
    border-bottom: none;
  }
}
:deep(.van-nav-bar) {
  border-bottom: 1px solid #e0e0e2;
}
.solution-page {
  background-color: #f5f5f5;
  --van-primary-color: #ff4d4f;
}

.solution-list {
  background-color: #f4f4f4;
}

.solution-item {
  margin: 0 0 0.12rem;
  padding: 0.12rem 0.12rem 0;
  background-color: white;
  border-radius: 0;
  overflow: hidden;
}

/* 方案头部（专家信息） */
.solution-price {
  text-align: right;
  color: #e32222;
  display: flex;
  align-items: center;
  font-size: 0.16rem;
}

/* 赛事列表区域 */
.solution-matches {
  display: flex;
  justify-content: space-between;
}

.matches-container {
  position: relative;
}

.match-item {
  padding: 0 0 0.2rem;
}

.match-item:last-child {
  border-bottom: none;
}

.hidden-match {
  display: none;
}

.match-info {
  display: flex;
  gap: 8px;
  font-size: 0.14rem;
  color: #8f8f8f;
}

.match-teams {
  font-size: 0.16rem;
  color: #2d2d2d;
}

.team-tag {
  margin: 0 0.04rem;
}
</style>
