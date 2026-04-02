<template>
  <div class="anchor_center">
    <div class="anchor_navbar">
      <div class="anchor_back" @click="onClickLeft">
        <img src="../../assets/img/whiteback.png" alt />
      </div>
      <div class="anchor_nav">
        <div class="home" :class="{ 'on': activeIndex }" @click="swithItem(0)">{{ $t('主播中心') }}</div>
        <div class="profit" :class="{ 'on': !activeIndex }" @click="swithItem(1)">{{ $t('主播收益') }}</div>
      </div>
    </div>
    <div v-if="activeIndex">
      <div class="anchor_zt">
        <div>{{ $t('欢迎来到主播中心') }}</div>

        <img src="../../assets/img/chahua.png" alt />
      </div>
      <div class="anchor_des">
        <div class="des">
          <div>{{ $t('当前绑定手机号') }}</div>
          <div>{{ $t('申请成为主播，将以当前账号绑定的手机号码进行申请') }}</div>
        </div>
        <div class="phone">{{ userInfo.mobile }}</div>
      </div>
      <div class="anchor_rights">
        <div>{{ $t('主播的权利') }}</div>
        <div>1.{{ $t('成为主播，将有权限对比赛进行直播解说') }}</div>
        <div>2.{{ $t('优秀的主播，系统会将其推荐给体育粉和可能感兴趣的用户群体。') }}</div>
      </div>
      <div class="apply_anchor" :style="whether != 0 || whether != 1 ? 'background-color: #000;' : ''">
        <div v-if="whether == 0">{{ $t('主播申请审核中') }}</div>
        <div v-else-if="whether == 1">{{ $t('您已是平台主播') }}</div>
        <!-- <div v-else-if="whether == 2">主播申请没有通过</div> -->
        <div v-else @click="application">{{ $t('申请成为主播') }}</div>
      </div>
    </div>

    <div v-else>
      <div class="anchor_profit">
        <div class="anchor_date">
          <div class="an_time">
            <span @click="showPopup(0)">{{ startTimeD }}</span>
            <span>{{ $t('至') }}</span>
            <span @click="showPopup(1)">{{ endTimeD }}</span>
            <img src="../../assets/img/down1.png" alt />
          </div>
          <div class="an_money">{{ $t('筛选日期合计收益：') }}{{ gold_total }}{{ $t('金币') }}</div>
        </div>
      </div>
      <div class="section_3 flex-col"></div>
      <div class="profit_list" v-for="(item, index) in glodList" :key="index">
        <div class="box_12 flex-row">
          <div class="text-group_14 flex-col">
            <span class="text_50">{{ item.detailContent }}</span>
            <span class="text_51">{{ $t('赠送者：') }}{{ item.userName }}</span>
          </div>
          <div class="section_23 flex-col">
            <div class="block_6 flex-row justify-between">
              <img class="thumbnail_18" referrerpolicy="no-referrer" src="../../assets/img/jinb.png" />
              <span class="text_52">{{ item.goldChange }}</span>
            </div>
            <span class="text_53">{{ item.ctime }}</span>
          </div>
        </div>
        <div class="box_13 flex-col"></div>
      </div>
      <div class="empty" v-if="glodList.length == 0">
        <div class="empty_icon">
          <img src="../../assets/img/empty.png" alt />
        </div>
        <div class="text">{{ $t('暂无数据') }}</div>

      </div>
      <van-calendar color="#000" :show-title="false" type="range" :row-height="57" :show="isshow" :min-date="minDate"
        :max-date="maxDate" @close="isshow = false" @confirm="confirm" />
      <!-- <van-popup v-model:show="isshow" position="bottom">
        <van-date-picker v-model="currentDate" :title="$t('选择日期')" :min-date="minDate" :max-date="maxDate"
          @cancel="isshow = false" @confirm="confir" />
      </van-popup> -->
    </div>
  </div>
</template>
<script lang='ts' setup>
const { t } = useI18n();
const currentDate = ref(["2021", "01", "01"]);
const minDate = new Date(2000, 0, 1);
const maxDate = new Date(2026, 0, 1);
const activeIndex = ref(true);
const glodIndex = ref(1);
const isShowWkibeDat = ref(true);
const relWkibedat = "2010/01/01";
const timeValue = ref(t("请选择时间"));
const isshow = ref(false);
const isLoadingShow = ref(true);
const endTime = ref("");
const startTime = ref("");
const endTimeD = ref(t("结束日期"));
const startTimeD = ref(t("开始日期"));
const seletTime = ref(-1);
const glodList = ref([]);
const whether = ref("");
const dayjs = useDayjs();
const gold_total = ref(0);
const userInfo = (useCookie("userInfo") as any) || {};

const onClickLeft = () => {
  history.back();
};
const swithItem = n => {
  if (n == 0) {
    activeIndex.value = true;
  } else {
    activeIndex.value = false;
  }
};
const confirm = (val: any) => {
  isshow.value = false;
  startTime.value = dayjs(val[0]).unix();
  endTime.value = dayjs(val[1]).unix();
  startTimeD.value = dayjs.unix(val[0] / 1000).format('YYYY/MM/DD')
  endTimeD.value = dayjs.unix(val[1] / 1000).format('YYYY/MM/DD')
  // let year = val.selectedValues[0];
  // let month = val.selectedValues[1] + 1;
  // let day = val.selectedValues[2];
  // if (month >= 1 && month <= 9) {
  //   month = `0${month}`;
  // }
  // if (day >= 1 && day <= 9) {
  //   day = `0${day}`;
  // }
  // timeValue.vaue = `${year}-${month}-${day}`;
  // console.log(timeValue.vaue);
  // if (seletTime.value == 0) {
  //   startTimeD.value = timeValue.vaue
  //   startTime.value = new Date(timeValue.vaue).getTime();
  // } else {
  //   endTime.value = new Date(timeValue.vaue).getTime();
  //   endTimeD.value = timeValue.vaue
  // }
  // if (startTime.value == "") {
  //   return
  // }
  // if (endTime.value == "") {
  //   return
  // }
  goldDetail();
  goldTotal();
};
const goldDetail = async () => {
  const { result, status } = await useRequest.get(`/java/anchor/goldDetail`, {
    endTime: endTime.value,
    pageIndex: glodIndex.value,
    size: 10,
    startTime: startTime.value
  });
  if (status == "success") {
    glodList.value = result.records;
  }
};
const goldTotal = async () => {
  const { result, status } = await useRequest.get(`/java//anchor/goldTotal`, {
    endTime: endTime.value,
    startTime: startTime.value
  })
  if (status == "success") {
    gold_total.value = result;
  }
}
const application = async () => {
  const { result, status } = await useRequest.post(`/java/anchor/application`);
  if (status == 'success') {
    showToast(t("提交成功"));
  }
  iswhether();
};

const iswhether = async () => {
  const { result, status } = await useRequest.get(`/java/anchor/whether`);
  if (status == "success") {
    whether.value = result;
    console.log(userInfo.value);

  }
};
const onLoad = () => {
  glodIndex.value = glodIndex.value + 1;
  goldDetail();
};

// 显示弹窗
const showPopup = (index) => {
  seletTime.value = index
  isshow.value = true;
  console.log(isshow.value);
  isLoadingShow.value = true;
  setTimeout(() => {
    isLoadingShow.value = false;
  }, 500);
};
goldTotal();
goldDetail();
iswhether()
</script>
<style lang="less" scope>
.anchor_center {
  width: 100%;
  min-height: 100vh;
  background-image: url("../../assets/img/bg@2x.png");
  background-repeat: no-repeat;
  background-size: cover;

  .anchor_navbar {
    font-size: 0.16rem;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.4);
    display: flex;
    padding-top: 0.3rem;
    padding-left: 0.06rem;

    .anchor_nav {
      display: flex;
      // align-items: center;
      padding-left: 0.61rem;

      .profit {
        padding-left: 0.34rem;
      }
    }

    .anchor_back {
      img {
        width: 0.41rem;
        height: 0.4rem;
      }
    }

    .on {
      // font-weight: 600;
      color: #ffffff;
      line-height: 22px;
      //   width: 0.64rem;
    }

    .on::after {
      content: "";
      // width: 0.19rem;
      height: 0.03rem;
      background: #ffffff;
      border-radius: 1px;
      display: block;
      margin: 0.06rem auto 0;
    }
  }

  .anchor_zt {
    font-size: 0.14rem;
    font-weight: 600;
    color: #ffffff;
    width: 3.38rem;
    margin: 0.4rem auto 0;

    div {
      padding-bottom: 0.2rem;
    }

    img {
      width: 3.38rem;
      height: 1.77rem;
    }
  }

  .anchor_des {
    padding-left: 0.16rem;
    padding-top: 0.12rem;

    .des {
      font-size: 0.14rem;
      font-weight: 500;
      color: #ffffff;

      div:nth-child(2) {
        color: rgba(255, 255, 255, 0.4);
      }
    }

    .phone {
      font-size: 0.14rem;
      font-weight: 500;
      color: #ffffff;
      padding-left: 0.16rem;
      padding-top: 0.2rem;
    }
  }

  .anchor_rights {
    margin: 0.2rem 0.16rem 0;
    padding: 0.18rem;
    background: rgba(247, 248, 249, 0.05);

    div {
      font-size: 0.14rem;
      font-weight: 600;
      color: rgba(247, 248, 249, 0.55);
      line-height: 0.2rem;
    }
  }

  .apply_anchor {
    width: 2rem;
    padding: 0.1rem;
    margin: 0.32rem auto 0;
    background: rgba(247, 248, 249, 0.55);
    color: #ffffff;
    font-weight: 500;
    text-align: center;
    font-size: 0.16rem;
    border-radius: .3rem;
  }

  .anchor_date {
    background-image: url("../../assets/img/mony.png");
    background-size: 100% 100%;
    background-repeat: no-repeat;
    width: 100%;
    height: 1rem;
    padding: 0.26rem 0 0 0.18rem;

    .an_time {
      font-size: 0.16rem;
      font-weight: 500;
      color: #ffffff;
      display: flex;
      align-items: center;

      span:nth-child(2) {
        font-size: 0.12rem;
        font-weight: 400;
        color: #ffffff;
        padding: 0 0.04rem;
      }

      img {
        width: 0.12rem;
        height: 0.12rem;
        margin-left: 0.04rem;
      }
    }

    .an_money {
      font-size: 0.12rem;
      font-weight: 400;
      color: #ffffff;
      padding-top: 0.04rem;
    }
  }

  .section_3 {
    background-color: rgba(255, 255, 255, 0.05);
    width: 100%;
    height: 0.1rem;
  }

  .box_12 {
    width: 337px;
    margin: 15px 20px 0 18px;
    justify-content: space-between;
  }

  .box_13 {
    background-color: rgba(255, 255, 255, 0.05);
    width: 375px;
    height: 1px;
    margin-top: 14px;
  }

  .text-group_14 {}

  .text_50 {
    overflow-wrap: break-word;
    color: rgba(255, 255, 255, 1);
    font-size: 0.14rem;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    text-align: left;
    white-space: nowrap;
    line-height: 0.2rem;
    margin-right: 0.41rem;
  }

  .text_51 {
    overflow-wrap: break-word;
    color: rgba(255, 255, 255, 1);
    font-size: 0.12rem;
    font-family: PingFangSC-Regular;
    font-weight: NaN;
    text-align: left;
    white-space: nowrap;
    line-height: 0.17rem;
    margin-top: 0.02rem;
  }

  .section_23 {
    margin-top: 0.01rem;
  }

  .block_6 {
    width: 0.3rem;
    margin-left: 0.73rem;
  }

  .thumbnail_18 {
    width: 0.11rem;
    height: 0.11rem;
    margin: 0.04rem 0 0.04rem 0;
  }

  .text_52 {
    overflow-wrap: break-word;
    color: rgba(255, 166, 53, 1);
    font-size: 0.16rem;
    font-weight: 700;
    text-align: left;
    white-space: nowrap;
    line-height: 0.19rem;
  }

  .text_53 {
    overflow-wrap: break-word;
    color: rgba(255, 255, 255, 1);
    font-size: 0.12rem;
    font-family: PingFangSC-Regular;
    text-align: left;
    white-space: nowrap;
    line-height: 0.17rem;
    margin-top: 0.02rem;
  }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-top: 0.8rem;
    font-size: 0.14rem;
    font-weight: 500;
    color: #ffffff;
    // opacity: 0.35;

    img {
      width: 1.32rem;
      height: 1.07rem;
    }

    .text {
      margin-top: 0.18rem;
    }
  }
}
</style>