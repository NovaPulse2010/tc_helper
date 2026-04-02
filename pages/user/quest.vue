<template>
  <div class="container">
    <NavBar :title="$t('任务中心')" :type="2" />
    <div class="bg">
      <div class="flex-x-between flex-y-center">
        <div class="flex-col" style="color: #fff">
          <div class="f12 flex-y-center">
            <img style="height: 0.16rem" src="https://img.pandascore.live/static/q-qg60E7HYWtoY2qJtgmt_48_48.png" alt="" />
            {{ $t('我的金币') }}
          </div>
          <div class="f34">{{ userGold && userGold.gold ? userGold.gold : 0 }}</div>
        </div>
        <img style="height: 0.3rem" v-if="signDetail.todaySignIn === 0" @click="handleSignIn"
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/static/tkbGot3xgmbuNIdjRsSZ5_252_90.png' : 'https://img.pandascore.live/static/taskbutton.png'"
          alt="" />
      </div>
      <div class="sign">
        <div class="flex-x-between flex-y-center">
          <div class="f14 flex-y-center" style="color: #999">
            <img style="height: 0.16rem; margin-right: 0.02rem"
              src="https://img.pandascore.live/static/J22TaK8eNdhbQJ8nfEDzf_48_48.png" alt="" />
            {{ $t('连续签到领金币') }}
          </div>
          <div class="f12 fw">{{ $t('已连签') }}{{ signDetail.signInDay }}{{ $t('天') }}</div>
        </div>
        <div class="flex-wrap flex-row" style="margin-top: 0.16rem">
          <div class="sign_item flex-col" v-for="(item, index) in signDetail.signInVos" :key="index">
            <div :class="`sign_item_top flex-center ${item.type === 2 ? 'signed' : ''}`">{{ $t('第') }}{{ index + 1 }}{{
              $t('天') }}</div>
            <div :class="`sign_item_content flex-col flex-center ${item.type === 2 ? 'signed' : ''}`">
              <img class="sign_img"
                :src="index === 2 || index === 6 ? 'https://img.pandascore.live/static/fVZaHIJchGMfLbQGuSDav_108_108.png' : 'https://img.pandascore.live/static/t_FxpvQiA2kpFSTpdA-rk_108_108.png'"
                alt="" />
              <div class="flex-y-center">
                <van-icon v-if="item.type === 2" name="checked" color="#45C93A" />
                +{{ item.gold }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="flex-x-center">
        <img class="task_title_img"
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/static/pO66iDAPA4FVC7jGSXZt8_414_60.png' : 'https://img.pandascore.live/static/tasktitle.png'"
          alt="" />
      </div>
      <div class="task_card flex-x-between flex-y-center" v-for="(item, index) in taskList" :key="index">
        <div class="flex-row">
          <img class="task_img" src="https://img.pandascore.live/default/170252009777408607.jpg" alt="" />
          <div class="flex-col">
            <div class="flex-y-center task_name">
              {{ item.taskName }}
              <img class="gold_icon" src="https://img.pandascore.live/static/q-qg60E7HYWtoY2qJtgmt_48_48.png" alt="" />
              +{{ item.gold }}（
              <div class="task_score">{{ item.completedCount }}</div>
              /{{ item.taskCount }}）
            </div>
            <div class="task_text">{{ item.taskExplain }}</div>
          </div>
        </div>

        <div :class="`task_but flex-center ${item.receiveGold != 1 ? 'incomplete' : ''}`"
          @click="handleTaskReceiveGold(item)">
          {{ $t(receiveGoldMap[item.receiveGold]) }}</div>

      </div>

    </div>
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
const loading = ref(true);
const userInfo = (useCookie("userInfo") as any) || {};
const userGold = ref("");
const signDetail = ref({});
const list = ref([]);
const lang = useCookie("lang")
const taskList = ref([]);
const receiveGoldMap = {
  // <!-- receiveGold 金币是否领取。0：不可领取 1：待领取 2：已领取 -->
  0: "不可领取",
  1: "待领取",
  2: "已领取",
};
// 获取金币
const handleUserGold = async () => {
  const { result, status } = await useRequest.get("/java/user/userGold", {
    userId: userInfo.value.uid,
  });
  if (status === "success") {
    userGold.value = result;
  }
};
// 获取签到列表
const handleUserSignIn = async () => {
  const { result, status } = await useRequest.get(
    "/java/user/getUserSignIn",
    {}
  );
  if (status === "success") {
    signDetail.value = result;
    handleUserGold();
  }
};
// 获取任务列表
const handleTaskList = async () => {
  const { result, status } = await useRequest.get(
    "/java/user/getUserTaskInfo",
    {}
  );
  if (status === "success") {
    taskList.value = result;
  }
};
// 领取任务金币
const handleTaskReceiveGold = async (item: any) => {
  if (item.receiveGold != 1) return false;
  const { result, status } = await useRequest.get("/java/user/taskReceiveGold", {
    taskId: item.taskId,
  });
  if (status === "success") {
    showToast("+" + item.gold);
    handleTaskList();
    handleUserGold();
  }
};
// 用户签到
const handleSignIn = async (item: any) => {
  const { result, status } = await useRequest.get("/java/user/signIn", {
    index: Number(signDetail.value.signInDay) + 1,
  });
  if (status === "success") {
    showToast(result);
    handleUserSignIn();
  }
};
handleUserGold();
handleUserSignIn();
handleTaskList();
</script>
<style lang="less" scoped>
.bg {
  background: url("https://img.pandascore.live/static/S2VcY7zK8cjI9mVjxaqsq_750_580.png") no-repeat top #fff;
  background-size: 100%;
  padding: 0.23rem 0.13rem;

  .sign {
    background: #fff;
    width: 3.5rem;
    padding: 0.14rem 0.11rem;
    border-radius: 0.06rem;
    margin-top: 0.28rem;

    .sign_item {
      width: 0.78rem;
      height: 0.93rem;
      margin-right: 0.05rem;
      margin-bottom: 0.08rem;

      &:nth-child(4n) {
        margin-right: 0;
      }

      &:nth-child(7) {
        width: 1.61rem;
        margin-right: 0;
      }

      .sign_item_top {
        width: 100%;
        height: 0.23rem;
        background: rgba(255, 139, 16, 0.8);
        border-radius: 0.06rem 0.06rem 0 0;
        font-size: 0.12rem;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: 500;
        color: #ffffff;

        &.signed {
          background: rgba(255, 180, 16, 0.6);
        }
      }

      .sign_item_content {
        width: 100%;
        height: 0.7rem;
        background: #fff2d5;
        border-radius: 0.06rem 0.06rem 0 0;
        font-size: 0.16rem;
        font-family: DINAlternate-Bold, DINAlternate;
        font-weight: bold;
        color: #483d2c;

        &.signed {
          background: rgba(255, 242, 213, 0.4);
        }

        .sign_img {
          width: 0.36rem;
          height: 0.36rem;
          margin-bottom: 0.04rem;
        }
      }
    }
  }

  .task_title_img {
    width: 1.38rem;
    height: 0.2rem;
    margin: 0.28rem auto 0.12rem auto;
  }

  .task_card {
    width: 3.5rem;
    height: 0.8rem;
    background: #f7f7f7;
    border-radius: 0.06rem;
    padding: 0 0.1rem;
    margin-bottom: 0.08rem;

    .task_img {
      width: 0.36rem;
      height: 0.36rem;
      margin-right: 0.1rem;
    }

    .task_name {
      font-size: 0.14rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #303133;
      line-height: 0.2rem;

      .task_score {
        color: #f87040;
      }

      .gold_icon {
        width: 0.16rem;
        height: 0.16rem;
        margin: 0 0.04rem;
      }
    }

    .task_text {
      font-size: 0.12rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #939495;
      line-height: 0.17rem;
      margin-top: 0.02rem;
    }

    .task_but {
      min-width: 0.74rem;
      height: 0.34rem;
      background: #f6562e linear-gradient(180deg, #fb844f 0%, #f54d27 100%);
      border-radius: 0.17rem;
      font-size: 0.12rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #ffffff;
      white-space: nowrap;
      padding: 0 .1rem;

      &.incomplete {
        opacity: 0.3;
      }
    }
  }
}
</style>
