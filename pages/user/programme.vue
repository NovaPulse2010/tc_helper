<template>
  <div class="expert_con">
    <NavBar title="已购方案">
      <img
        class="nav_left"
        src="https://file.okayscore.com/icon/UI_icon_expert_3.png"
        alt=""
      />
    </NavBar>
    <van-list
      v-model:loading="fetchLoading"
      :immediate-check="false"
      :finished="isEnd"
      :finished-text="$t('没有更多了')"
      :loading-text="$t('加载中')"
    >
      <div
        class="sort_card flex-col"
        v-for="(item, index) in plansList"
        :key="index"
      >
        <div class="card_content" @click="goToPlanDetail(item.expertPlanId)">
          <div class="prediction_person flex-y-center flex-x-between">
            <div class="flex-y-center">
              <NuxtLink :to="`/expert/info/${item.userId}`" @click.stop>
                <img
                  class="prediction_person_avater"
                  :src="item.userAvatar"
                  alt=""
                />
              </NuxtLink>
              <div class="flex-col">
                <div class="user_name flex">
                  {{ item.userName }}
                  <div
                    class="prediction_person_win flex-y-center"
                    v-show="item.continuousNum > 0"
                  >
                    {{ item.continuousNum }}{{ $t("连胜") }}
                  </div>
                </div>
                <span class="user_desc text_over">
                  {{ item.userDescription }}
                </span>
              </div>
            </div>
            <div class="flex-y-end prediction_person_win_rate">
              {{ $t("准确率") }}
              <!-- style="font-family: DIN-Bold;" -->
              <div class="prediction_person_win_rate_num">
                {{ Math.round(item.accuracy * 10) / 10 }}
              </div>
              %
            </div>
          </div>
          <div class="prediction_content">{{ item.title }}</div>
          <div class="time_team">
            <div class="prediction_info">
              {{
                lang == "zh_CN"
                  ? dayjs.unix(item.matchStartTime).format("MM/DD HH:mm")
                  : dayjs.unix(item.matchStartTime).format("DD/MM HH:mm")
              }}
            </div>
            <div class="match_teams">
              {{ item.homeName }}VS{{ item.awayName }}
            </div>
          </div>
          <div class="flex-x-between flex-y-center prediction_result">
            <div class="prediction_result_time">
              {{ formatDate(item.publishTime) }}
            </div>
            <div class="flex-y-center">
              <div v-show="item.lostFefund">
                {{ $t("不中退币") }}&nbsp;&nbsp;|&nbsp;&nbsp;
              </div>
              <!-- https://img.pandascore.live/static/diamonds_logo.png -->
              <img
                class="prediction_result_icon"
                :src="
                  item.payType === 'DIAMOND'
                    ? 'https://file.okayscore.com/icon/UI_moneyicon_01.png'
                    : 'https://img.pandascore.live/static/gold_coins.png'
                "
                alt=""
              />
              <div
                :class="
                  item.payType !== 'DIAMOND'
                    ? 'prediction_result_glod'
                    : 'prediction_result_diamond'
                "
              >
                {{
                  item.firstPayPlans == true ? item.firstPlansGolds : item.gold
                }}
              </div>
            </div>
          </div>
          <div class="prediction_buy_list flex-x-between">
            <div class="flex-center">
              <div class="prediction_user_list" v-show="item.buyCount > 0">
                <img
                  class="icon_user"
                  v-for="(item2, index2) in item.buyUserAvatar"
                  :key="index2"
                  :src="item2"
                  alt=""
                />
              </div>
              <span v-show="item.buyCount > 0"
                >{{ item.buyUserName }}{{ $t("等") }}{{ item.buyCount
                }}{{ $t("人刚刚购买了") }}</span
              >
            </div>
            <div class="first_pay" v-show="item.firstPayPlans == true">
              <span class="s1">{{ $t("首单特惠") }}</span>
              <span class="s2"> {{ $t("原价：") }}{{ item.gold }} </span>
            </div>
          </div>
        </div>
      </div>
      <template #finished>
        <div v-if="plansList.length === 0" class="empty">
          <div class="empty_icon">
            <img src="../assets/img/empty.png" alt="" />
          </div>
          <div class="text">{{ $t("暂无数据") }}</div>
        </div>
        <div v-else>
          {{ $t("没有更多了") }}
        </div>
      </template>
    </van-list>
  </div>
</template>

<script lang="ts" setup>
import NavBar from "@/components/NavBar.vue";

const plansList = ref([]) as any;
const fetchLoading = ref(true);
const isEnd = ref(false);
const pageIndex = ref(0);
const dayjs = useDayjs();
const router = useRouter();
const lang = useCookie("lang");

// 跳转到方案详情页
const goToPlanDetail = (expertPlanId: string) => {
  router.push(`/plan/${expertPlanId}`);
};
// 获取专家方案列表
const getPlans = async () => {
  const { result, status } = await useRequest.get(
    "/java/expert_plan/userExpertPlanOrder",
    {
      pageIndex: pageIndex.value,
    }
  );
  if (status === "success") {
    fetchLoading.value = false;
    plansList.value = plansList.value.concat(result);
    if (plansList.value.length == result.length) {
      isEnd.value = true;
    }
  }
};

// 组件挂载时获取数据
// onMounted(() => {
getPlans();
// });
</script>

<style lang="less" scoped>
.expert_con {
  padding: 0 0.1rem;
  .sort_tabs {
    padding: 0 0.16rem;
    .sort_tabs_item {
      width: 0.86rem;
      height: 0.28rem;
      font-size: 0.12rem;
      line-height: 0.28rem;
      border-radius: 4px;
      border: 1px solid #ebebeb;
      margin-right: 0.24rem;
      text-align: center;

      &.active {
        color: #000;
        border: 1px solid #000000;
      }
    }
  }

  .game_tabs {
    padding-left: 0.2rem;
    line-height: 0.44rem;
    margin-bottom: 0.16rem;
    width: 100%;

    :deep(.van-tabs) {
      width: 100%;
    }

    :deep(.van-tab) {
      flex: none;
      margin-right: 0.16rem;
    }

    :deep(.van-tabs__line) {
      background: #000000;
    }
  }

  .sort_card {
    margin-bottom: 0.1rem;
    padding: 0 0.1rem;
    border-radius: 8px;
    background: #fff;
    .prediction_content {
      font-size: 0.14rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #303133;
      line-height: 0.25rem;
    }
    .time_team {
      display: flex;
      align-items: center;
      font-size: 0.12rem;
      color: #585858;
      background: #f5f7fa;
      line-height: 0.3rem;
      font-family: PingFangSC-Medium, PingFang SC;
    }

    .prediction_info {
      padding-left: 0.08rem;
    }
    .match_teams {
      padding-left: 0.08rem;
    }
    .prediction_buy_list {
      display: flex;
      align-items: center;
      font-size: 0.12rem;
      color: #909399;

      .prediction_user_list {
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

      .first_pay {
        width: 1.3rem;
        text-align: right;

        .s1 {
          border: 1px solid #e51f1f;
          font-size: 0.11rem;
          color: #e51f1f;
          border-radius: 2px;
          padding: 0 0.04rem;
        }

        .s2 {
          text-decoration: line-through;
          margin-left: 0.1rem;
        }
      }
    }

    .prediction_result {
      font-size: 0.12rem;
      font-family: PingFang-SC-Medium, PingFang-SC;
      line-height: 0.3rem;

      .prediction_result_time {
        color: #808384;
      }

      .prediction_result_icon {
        width: 0.18rem;
        height: 0.18rem;
        margin-right: 0.04rem;
      }

      .prediction_result_glod {
        font-size: 0.18rem;
        font-family: DINAlternate-Bold, DINAlternate;
        font-weight: bold;
        line-height: 0.21rem;
        color: #ffa635;
      }

      .prediction_result_diamond {
        font-size: 0.18rem;
        font-family: DINAlternate-Bold, DINAlternate;
        font-weight: bold;
        line-height: 0.21rem;
        color: #e63a3a;
      }
    }

    .prediction_person {
      height: 0.61rem;
      width: 100%;
      font-size: 0.14rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      line-height: 0.2rem;

      .user_name {
        font-size: 0.14rem;
        // font-weight: 600;
        color: #303133;
      }

      .user_desc {
        width: 1.6rem;
        font-size: 12px;
        font-weight: 500;
        color: #909399;
        //超过显示省略号
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .prediction_person_avater {
        width: 0.46rem;
        height: 0.46rem;
        margin-right: 0.06rem;
        border-radius: 100%;
        padding: 0.003rem;
        border: 1px solid rgba(191, 194, 204, 0.45);
      }

      .prediction_person_win {
        min-width: 0.42rem;
        height: 0.18rem;
        background: url("https://img.pandascore.live/static/0U2qU_NctHxxjZVQELLM4_126_54.png")
          no-repeat;
        background-size: 100% 100%;
        font-size: 0.1rem;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: 500;
        color: #000000;
        line-height: 0.14rem;
        padding-left: 0.1rem;
      }

      .prediction_person_win_rate {
        padding: 0 0.04rem;
        // border: 1px solid #f1821a;
        white-space: nowrap;
        font-size: 0.14rem;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: 500;
        color: #ff3233;
        // background: hwb(46 36% 7%);

        .prediction_person_win_rate_num {
          font-size: 0.16rem;
          font-family: DINAlternate-Bold, DINAlternate;
          font-weight: bold;
          color: #f2292a;
          margin: 0 0.02rem 0 0.02rem;
          padding: 0 0.02rem;
        }
      }
    }
  }

  .empty {
    margin-top: 0.2rem !important;
    text-align: center;
    padding: 0.5rem 0;
  }

  .empty_icon {
    margin-bottom: 0.1rem;
  }

  .empty_icon img {
    width: 1rem;
    height: 1rem;
  }

  .text {
    font-size: 0.14rem;
    color: #909399;
  }
}
</style>
