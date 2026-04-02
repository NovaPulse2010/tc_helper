<template>
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />
  <div class="pool flex-col" v-else>
    <div class="pool_top">
      <!-- <NavBar :title="$t('专家主页')" /> -->
      <NuxtLink to="/expert" class="back">
        <img src="https://file.okayscore.com/icon/qietu_back.png" alt="" />
      </NuxtLink>
      <div class="pool_tit">
        <!-- class 专家英文 -->
        <div class="pool_info">
          <img
            class="avatar"
            onerror="javascript:this.src='https://img.pandascore.live/default/player.png'"
            :src="expertInfo.userAvatar"
            alt=""
          />
          <div class="user_info">
            <div class="pool_name">
              {{ expertInfo.userName }}
            </div>
            <div class="user_txt">
              {{ expertInfo.description }}
            </div>
            <div class="pool_liansheng flex-y-center">
              <div
                class="win_badge flex-y-center"
                v-show="expertInfo.continuousNum > 2"
              >
                {{ expertInfo.continuousNum }}{{ $t("连胜") }}
              </div>
            </div>
          </div>
        </div>
        <!-- <div class="follow_button" @click="toggleFollow">
          <span v-if="isFollowing" class="following">+ {{ $t("已关注") }}</span>
          <span v-else class="not-following">+ {{ $t("关注") }} </span>
        </div> -->
      </div>
      <div class="user_record">
        <div class="user_accuracy">
          {{ $t("准确率") }}
          <i class="binbold">{{ expertInfo.accuracy.toFixed(2) }}</i
          >%
        </div>
      </div>
    </div>

    <div class="user_con">
      <!-- <span class="user_label">{{ $t("近期战绩") }}</span> -->
      <div
        class="record_chart"
        v-if="expertInfo.predictInfo && expertInfo.predictInfo.length > 0"
      >
        <div
          id="recordChart"
          class="chart_container"
          style="width: 3.25rem; height: 1rem"
        ></div>
        <div class="record_stats">
          <span>近{{ displayCount }}场 走势：</span>
          <span class="red">{{ winCount }}红</span>
          <span class="gray">{{ drawCount }}走</span>
          <span class="black">{{ lossCount }}黑</span>
        </div>
      </div>
    </div>
    <!-- <img class="top" src="https://img.pandascore.live/default/1699324383914bg@3x.png" alt=""> -->
    <div class="pool_con">
      <!-- 暂时隐藏 -->
      <!-- <div class="user_record " v-show="expertAccuracy.length >= 3">
				<div class="user_con">
					<span class="user_label">{{ $t("擅长联赛") }}</span>
					<span class="user_txt">
						<span v-for="(item, index) in expertAccuracy" :key="index">{{ item.name }}</span>
					</span>
					<em class="user_trian">></em>
				</div>
			</div> -->
      <!-- <van-list v-model:loading="fetchLoading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
				:finished-text="$t('没有更多了')" @load="onLoad"> -->
      <div class="plan_con">
        <div class="plan_con_title">
          最新推单({{ expertLibraryList.length }})
        </div>
        <div
          class="plan_item"
          v-for="(item, index) in expertLibraryList"
          :key="index"
        >
          <NuxtLink :to="`/plan/${item.expertPlanId}`">
            <div class="plan_tit">
              {{ item.title }}
            </div>
            <div class="plan_desc">
              {{
                lang == "zh_CN"
                  ? dayjs.unix(item.matchStartTime * 1000).format("MM/DD HH:mm")
                  : dayjs.unix(item.matchStartTime * 1000).format("DD/MM HH:mm")
              }}
              丨 {{ item.homeName }}
              VS
              {{ item.awayName }}
            </div>
            <div class="plan_other">
              <div class="plan_time">
                {{ formatDate(item.publishTime) }}
              </div>
              <div class="plan_right" v-show="saleState == true">
                <div class="plan_label" v-if="item.lostFefund">
                  {{ $t("不中退币") }}
                </div>
                <span v-if="item.lostFefund">|</span>
                <img
                  class="icon_money"
                  :src="
                    item.payType === 'DIAMOND'
                      ? 'https://file.okayscore.com/icon/UI_moneyicon_01.png'
                      : 'https://img.pandascore.live/static/gold_coins.png'
                  "
                  alt=""
                />
                <div class="plan_money binbold">
                  {{ item.gold }}
                </div>
              </div>
            </div>
            <!-- <div class="plan_buy_list" v-show="saleState == true">
              <div class="plan_user_list">
                <img
                  v-for="(item2, index) in item.buyUserAvatar"
                  :key="index"
                  class="icon_user"
                  :src="item2"
                  alt=""
                />
              </div>
              <span
                >{{ item.buyUserName }}{{ $t("等") }}{{ item.buyCount
                }}{{ $t("人刚刚购买了") }}</span
              >
            </div> -->
            <img
              v-if="item.predictResult == 2"
              class="predictResult"
              src="https://img.pandascore.live/default/171135204927635483.jpg"
              alt=""
            />
            <img
              v-if="item.predictResult == 1"
              class="predictResult"
              src="https://img.pandascore.live/default/171135208188886142.jpg"
              alt=""
            />
          </NuxtLink>
        </div>
      </div>
      <!-- </van-list> -->
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as echarts from "echarts";
const { t } = useI18n();
const dayjs = useDayjs();
const route = useRoute();
const expertId = ref(Number(route.params.id));
const expertLibraryList = ref([]) as any;
const fetchLoading = ref(true);
const isEnd = ref(false);
const pageIndex = ref(0);
const saleState = ref(true); //是否在售。true：是；false：否
const expertInfo = ref([]) as any;
const expertAccuracy = ref([]) as any;
const echartShow = ref(false);
const expertInfoGraph = ref("");
const expertPlans = ref("") as any;
const oldExpertPlans = ref("") as any;
const lang = useCookie("lang");
const router = useRouter();
// 添加关注状态变量
const isFollowing = ref(false);

// 专家主页:准确率曲线图
const displayCount = ref(5); // 默认显示近5场战绩
const winCount = ref(0);
const drawCount = ref(0);
const lossCount = ref(0);

const token = useCookie("token");
const loading = ref(true);

// 初始化战绩走势折线图
const initRecordChart = () => {
  const chartDom = document.getElementById("recordChart");
  if (!chartDom) return;
  const myChart = echarts.init(chartDom);

  let predictInfo = expertInfo.value.predictInfo;
  if (predictInfo.length > 10) {
    predictInfo = predictInfo.slice(-10);
  }

  // 准备数据
  const xAxisData = Array.from({ length: predictInfo.length }, (_, i) =>
    (i + 1).toString()
  );

  const seriesData = predictInfo.map((item) => {
    let value = 0;
    if (item === 2) value = 3; // 红
    if (item === 0) value = 2; // 走
    if (item === 1) value = 1; // 黑

    // 使用更明确的样式设置
    let itemStyle = {};
    if (value === 3) {
      itemStyle = {
        color: "#e32222",
        borderWidth: 0,
        borderType: "solid",
        borderColor: "#e32222",
        borderRadius: 4,
      };
    } else if (value === 2) {
      itemStyle = {
        color: "#3a7dff",
        borderWidth: 2,
        borderType: "solid",
        borderColor: "#e32222",
        borderRadius: 4,
      };
    } else if (value === 1) {
      itemStyle = {
        color: "#ffffff",
        borderWidth: 2,
        borderType: "solid",
        borderColor: "#e32222",
        borderRadius: 4,
      };
    }

    return {
      value: value,
      itemStyle: itemStyle,
    };
  });
  const option = {
    grid: {
      left: "15%",
      right: "5%",
      top: "10%",
      bottom: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: xAxisData,
      axisLabel: { show: false },
      axisTick: { show: false },
      axisLine: { show: false },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 4,
      interval: 1,
      splitLine: {
        show: true,
        lineStyle: {
          type: "dashed",
          color: "#eee",
        },
      },
      axisLabel: {
        show: true,
        formatter: function (value) {
          if (value === 1) return "{redBorder|黑}";
          if (value === 2) return "{blueBorder|走}";
          if (value === 3) return "{redBorder|红}";
          return "";
        },
        color: "#e32222",
        fontSize: 12,
        // 使用rich配置来定义不同标签的样式
        rich: {
          redBorder: {
            color: "#e32222",
            // fontWeight: 'bold',
            backgroundColor: "transparent",
            borderColor: "#e32222",
            borderWidth: 1,
            borderRadius: 10,
            padding: [4, 4],
          },
          blueBorder: {
            color: "#3a7dff",
            // fontWeight: 'bold',
            backgroundColor: "transparent",
            borderColor: "#3a7dff",
            borderWidth: 1,
            borderRadius: 10,
            padding: [4, 4],
          },
        },
      },
      axisTick: { show: false },
      axisLine: { show: false },
    },
    series: [
      {
        type: "line",
        data: seriesData,
        lineStyle: {
          color: "#E32222",
          width: 2,
        },
        symbolSize: 8,
        symbol: "circle",
        showSymbol: true,
        emphasis: {
          symbolSize: 10,
          itemStyle: {
            shadowBlur: 10,
            shadowColor: "rgba(0, 0, 0, 0.2)",
          },
        },
      },
    ],
  };

  myChart.setOption(option);

  // 响应式处理
  window.addEventListener("resize", () => {
    myChart.resize();
  });
};

// 专家主页:专家信息
const getExpertInfo = async () => {
  const { result, status } = await useRequest.get(
    "/java/expert_plan/getExpertInfoH5",
    {
      expertId: expertId.value,
    }
  );
  if (status === "success") {
    expertInfo.value = result;
    expertLibraryList.value = result.userExpertPlanResponseVo.plans;
    // 处理战绩数据
    if (
      expertInfo.value.predictInfo &&
      expertInfo.value.predictInfo.length > 0
    ) {
      processRecordData();
      setTimeout(() => {
        initRecordChart();
      }, 500);
    }
    loading.value = false;
  }
};

// 专家主页:联赛准确率
const getExpertInfoAccuracy = async () => {
  const { result, status } = await useRequest.get(
    "/java/expert_plan/getExpertInfoAccuracy",
    {
      expertId: expertId.value,
    }
  );
  if (status === "success") {
    if (result.length >= 3) {
      expertAccuracy.value = result.slice(0, 3);
    } else {
      expertAccuracy.value = result;
    }
  }
};

// 添加关注/取消关注函数
const toggleFollow = async () => {
  if (!token.value) {
    showToast(t("请先登录, 再进行操作"));
    router.push("/login");;
  } else {
    const { status } = await useRequest.get("/java/user/followUser", {
      userId: expertId.value,
      isFollow: !isFollowing.value,
    });
    if (status === "success") {
      isFollowing.value = !isFollowing.value;
    }
  }
};

// 处理战绩数据
const processRecordData = () => {
  let predictInfo = expertInfo.value.predictInfo;
  // 如果超过10场显示近10场，否则显示所有
  if (predictInfo.length > 10) {
    predictInfo = predictInfo.slice(-10);
  }
  displayCount.value = predictInfo.length;
  winCount.value = predictInfo.filter((item) => item === 2).length;
  drawCount.value = predictInfo.filter((item) => item === 0).length;
  lossCount.value = predictInfo.filter((item) => item === 1).length;
};

// 专家主页:方案列表
const getHomeExpertPlans = async (type: any = "") => {
  const { result, status } = await useRequest.get(
    "/java/expert_plan/getHomeExpertPlans",
    {
      expertId: expertId.value,
      pageIndex: pageIndex.value,
      saleState: true,
    }
  );
  fetchLoading.value = false;
  if (status === "success") {
    expertPlans.value = result;
    if (result && result.plans.length > 0) {
      expertLibraryList.value = expertLibraryList.value.concat(result.plans);
    } else {
      isEnd.value = true;
    }
  }
};

getExpertInfo();
// getHomeExpertPlans()
// 暂时隐藏
// getExpertInfoAccuracy()
</script>
<style lang="less" scoped>
.pool {
  .pool_top {
    background: url(https://file.okayscore.com/icon/UI_zhuanjia_homepage_bg1.png)
      no-repeat;
    background-size: 100% 100%;
    height: 1.83rem;
    padding: 0 0.16rem;
    width: 100%;
    display: flex;
    flex-direction: column;
    .back {
      width: 0.35rem;
      height: 0.35rem;
      margin-top: 0.1rem;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .pool_tit {
      display: flex;
      align-items: center;
      margin-top: 0.1rem;
      .pool_info {
        display: flex;
        align-items: center;
      }
      .avatar {
        width: 0.76rem;
        height: 0.76rem;
        border-radius: 100%;
      }
      .user_info {
        display: flex;
        flex-direction: column;
        align-items: baseline;
        color: #fff;
        .user_txt {
          width: 1.7rem;
          font-size: 0.14rem;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-family: PingFangSC-Regular, PingFang SC;
        }
      }
      .pool_name {
        font-size: 0.16rem;
        color: #fff;
        font-weight: 500;
        margin-left: 0.1rem;
      }

      .pool_liansheng {
        margin-left: 0.03rem;

        .win_badge {
          min-width: 0.38rem;
          height: 0.2rem;
          background: url("https://img.pandascore.live/static/1Y050OOGGrqb2i0dXed7u_114_60.png")
            no-repeat;
          background-size: cover;
          z-index: 2;
          font-size: 0.1rem;
          font-family: PingFangSC-Medium, PingFang SC;
          font-weight: 500;
          color: #000000;
          line-height: 0.14rem;
          padding-left: 0.07rem;
        }

        img {
          width: 0.36rem;
        }
      }
      .follow_button {
        margin-left: auto;
        // padding: 0 .16rem;
        width: 0.8rem;
        height: 0.26rem;
        border-radius: 15px;
        text-align: center;
        line-height: 0.26rem;
        font-size: 0.12rem;
        background: #e32222;
        span.not-following {
          color: #fff;
        }
        span.following {
          color: #fff;
        }
      }
    }
    .user_record {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.12rem;
      position: relative;
      margin: 0.12rem 0;
      color: #fff;

      .user_accuracy {
        color: #fff;

        i {
          font-style: normal;
          font-weight: bold;
          font-size: 0.2rem;
          color: #e32222;
        }
      }
    }
  }

  .user_con {
    width: 100%;
    background: #fff;
    display: flex;

    i {
      display: inline-block;
      width: 0.08rem;
      height: 0.08rem;
      border-radius: 100%;
      background: #303133;
      margin-left: 0.06rem;
    }

    i.on {
      background: #d7372e;
    }

    .user_label {
      color: rgba(48, 49, 51, 0.5);
      width: 0.58rem;
      display: block;
    }

    .user_trian {
      position: absolute;
      right: 0.02rem;
      top: 50%;
      transform: translateY(-50%);
      color: #bfc2cc;
    }
  }

  .pool_con {
    padding: 0 0.16rem;
    background: #f4f4f4;

    /* 只显示在售方案标题 */
    .plan_title {
      display: flex;
      height: 0.44rem;
      align-items: center;
      justify-content: center;

      span {
        color: #303133;
        font-size: 0.14rem;
        font-weight: bold;
      }
    }

    .plan_con {
      .plan_con_title {
        color: #2d2d2d;
        font-size: 0.14rem;
        line-height: 0.34rem;
      }
      .plan_item {
        background: #fff;
        padding-top: 0.1rem;
        border-radius: 8px;
        position: relative;
        margin-bottom: 0.1rem;

        .plan_tit {
          font-size: 0.14rem;
          // font-weight: bold;
          color: #2d2d2d;
          margin-bottom: 0.06rem;
          padding-left: 0.1rem;
        }

        .predictResult {
          position: absolute;
          right: 0;
          bottom: 0.12rem;
          width: 0.67rem;
        }

        .plan_desc {
          background: #f8f8f8;
          color: #585858;
          font-size: 0.12rem;
          min-height: 0.36rem;
          line-height: 0.36rem;
          padding: 0 0.1rem;
          width: 3.25rem;
          margin: 0 auto;
        }

        .plan_other {
          display: flex;
          justify-content: space-between;
          color: #909399;
          font-size: 0.12rem;
          padding: 0.04rem 0.1rem;
          align-items: center;
          .plan_right {
            display: flex;
            align-items: center;

            span {
              margin: 0 0.1rem;
            }

            .plan_label {
              color: #355aff;
            }

            .icon_money {
              width: 0.24rem;
              height: 0.24rem;
            }

            .plan_money {
              font-size: 0.18rem;
              color: #e32222;
              font-weight: bold;
              font-family: PingFangSC-Medium, PingFang SC;
            }
          }
        }

        .plan_buy_list {
          display: flex;
          align-items: center;
          padding-bottom: 0.1rem;
          .plan_user_list {
            display: flex;

            .icon_user {
              width: 0.2rem;
              height: 0.2rem;
              margin-left: -0.1rem;
              border-radius: 100%;
            }

            .icon_user:first-child {
              margin-left: 0;
            }
          }

          font-size: 0.12rem;
          color: #8f8f8f;
          padding-left: 0.1rem;
        }
      }
    }
  }
}
.record_chart {
  margin: 0.1rem auto;
  background: #f6f6f6;
  padding: 0.1rem;
  border-radius: 8px;
  .chart_container {
    margin-bottom: 0.05rem;
  }
  .record_stats {
    display: flex;
    align-items: center;
    font-size: 0.1rem;
    color: #636363;
    padding-left: 0.25rem;
    > span {
      margin-right: 0.05rem;
    }
    .red {
      color: #d7372e;
    }
    .gray {
      color: #999;
    }
    .black {
      color: #303133;
    }
  }
}
</style>
