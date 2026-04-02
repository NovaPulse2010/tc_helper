<template>
  <div class="container">
    <NavBar :title="$t('收益明细')" />
    <van-sticky :offset-top="40">
      <div class="flex-y-center income_details">
        <div :class="payType === item.value ? 'tab tab_active' : 'tab'" @click="tabClick(item.value)"
          v-for="(item, index) in tabList" :key="index">{{ $t(item.name) }}</div>
      </div>
      <div class="flex-y-center income_container">
        <div class="income">
          <div class="time flex-y-center" @click="calendarShow = true">
            {{ formattedStart }}<span>{{ $t('至') }}</span>{{ formattedEnd }}<img class="icom"
              src="https://img.pandascore.live/static/anchor_xia.png" alt="">
          </div>
          <div class="num">{{ $t('筛选后合计收益') }}： {{ anchorGoldTotal }} {{ payType === 'DIAMOND' ? $t('钻石') : $t('金币') }}
          </div>
        </div>
        <img class="gold_icon" src="https://img.pandascore.live/static/anchor_bg2.png" alt="">
      </div>
    </van-sticky>

    <van-list v-model:loading="loading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
      :finished-text="$t('没有更多了')" @load="onLoad">
      <div class="gold_record flex-x-between flex-y-center" v-for="(item, index) in list" :key="index">
        <div class="flex-col">
          <div class="gold_cate">{{ item.detailContent }}</div>
          <div class="gold_time">{{ $t('赠送者') }}：{{ item.userName }}</div>
        </div>
        <div>
          <div class="flex-y-center flex-x-end">
            <img class="gold_icon"
              :src="payType === 'DIAMOND' ? 'https://img.pandascore.live/static/diamonds_logo.png' : 'https://img.pandascore.live/static/gold_coins.png'"
              alt="">
            <div :class="`${item.goldChange < 0 ? 'black' : ''} gold_num`"> {{
              item.goldChange }}
            </div>
          </div>
          <div class="gold_time">{{ lang == 'zh_CN' ? dayjs.unix(item.ctime).format('YYYY/MM/DD HH: mm') :
            dayjs.unix(item.ctime).format('DD/MM/YYYY HH: mm') }}</div>
        </div>

      </div>
      <template #finished>
        <div v-if="list.length === 0" class="empty">
          <div class="empty_icon">
            <img src="../assets/img/empty.png" alt="">
          </div>
          <div class="text">{{ $t('暂无数据') }}</div>
        </div>
        <div v-else>
          {{ $t('没有更多了') }}
        </div>
      </template>
    </van-list>
    <van-calendar v-model:show="calendarShow"
      :min-date="new Date(new Date().getFullYear() - 1, new Date().getMonth(), new Date().getDate())"
      :show-confirm="false" type="range" @confirm="onConfirm" />
  </div>
</template>
<script lang="ts" setup>
const loading = ref(true);
const pageIndex = ref(1);
const list = ref([]) as any;
const isEnd = ref(false);
const payType = ref('DIAMOND')
const dayjs = useDayjs();
const calendarShow = ref(false)
const lang = useCookie("lang")
const tabList = ref([
  {
    name: '钻石明细',
    value: 'DIAMOND'
  },
  {
    name: '金币明细',
    value: 'GOLD'
  }
])
// 获取当前月的第一天
const startOfMonth = dayjs().startOf('month');
// 获取当前月的最后一天
const endOfMonth = dayjs().endOf('month');
const formattedStart = lang.value == 'zh_CN' ? ref(startOfMonth.format('YYYY/MM/DD')) : ref(startOfMonth.format('DD/MM/YYYY'))
const formattedEnd = lang.value == 'zh_CN' ? ref(endOfMonth.format('YYYY/MM/DD')) : ref(endOfMonth.format('DD/MM/YYYY'))
const startTime = ref(startOfMonth.unix())
const endTime = ref(endOfMonth.unix())
const onConfirm = (values: any) => {
  const [start, end] = values;
  formattedStart.value = lang.value == 'zh_CN' ? dayjs(new Date(start)).format("YYYY/MM/DD") : dayjs(new Date(start)).format("DD/MM/YYYY");
  formattedEnd.value = lang.value == 'zh_CN' ? dayjs(new Date(end)).format("YYYY/MM/DD") : dayjs(new Date(end)).format("DD/MM/YYYY");
  startTime.value = dayjs(new Date(start)).unix();
  endTime.value = dayjs(new Date(end)).unix();
  calendarShow.value = false;
  pageIndex.value = 1
  list.value = [];
  init();
  goldTotal();
};
const init = async () => {
  const { result, status } = await useRequest.get(
    `/java/anchor/goldDetail`,
    {
      pageIndex: pageIndex.value,
      payType: payType.value,
      startTime: startTime.value,
      endTime: endTime.value
    }
  );
  if (status === "success") {
    list.value = [...list.value, ...result.records]
    loading.value = false;
    if (list.value.length >= result.total) {
      isEnd.value = true;
    }
  }
};
const anchorGoldTotal = ref(0)
const goldTotal = async () => {
  const { result, status } = await useRequest.get(`/java/anchor/goldTotal`, {
    payType: payType.value,
    startTime: startTime.value,
    endTime: endTime.value
  });
  if (status === "success") {
    anchorGoldTotal.value = result
  }
}
const tabClick = (value: any) => {
  pageIndex.value = 1
  list.value = [];
  payType.value = value;
  init()
}
const onLoad = () => {
  pageIndex.value = pageIndex.value + 1;
  init();
};
init();
goldTotal();
</script>
<style lang="less" scoped>
.container {
  .income_container {
    border-bottom: 1px solid #F6F6F6;
    padding-left: .18rem;
    padding-bottom: .24rem;

    .income {
      .num {
        font-weight: 400;
        font-size: .12rem;
        color: #000000;
        line-height: .17rem;
        text-align: left;
        font-style: normal;
        margin-top: .11rem
      }

      .time {
        .icom {
          width: .12rem;
          height: .12rem;
          margin-left: .03rem;
        }

        font-weight: 600;
        font-size: .16rem;
        color: #000000;
        line-height: .22rem;
        font-style: normal;

        span {
          margin: 0 .09rem;
          font-weight: 400;
          font-size: .12rem;
          color: #000000;
          line-height: .17rem;
          font-style: normal;
        }
      }

      flex: 1;
    }

    .gold_icon {
      width: 1.19rem;
      height: .82rem;
    }
  }

  .income_details {
    padding: .2rem .18rem .24rem .18rem;

    .tab_active {
      background: #000000 !important;
      color: #fff !important;

    }

    .tab {
      width: .80rem;
      height: .28rem;
      background: #EEEEEE;
      border-radius: .15rem;
      font-weight: 400;
      font-size: .12rem;
      color: #000000;
      line-height: .24rem;
      text-align: center;
      font-style: normal;
      line-height: .28rem;
      margin-right: .18rem;
    }

  }

  .gold_record {
    width: 100%;
    height: 0.68rem;
    padding: 0 0.24rem 0 0.18rem;
    border-bottom: solid 1px #f6f6f6;

    .gold_cate {
      font-size: 0.14rem;
      font-weight: 500;
      color: #303133;
    }

    .gold_time {
      font-size: 0.12rem;
      font-weight: 400;
      color: #909399;
      line-height: 0.17rem;
      margin-top: 0.02rem;
    }

    .gold_icon {
      width: 0.16rem;
      height: 0.16rem;
      margin-right: 0.03rem;
    }

    .gold_num {
      font-size: 0.16rem;
      font-weight: bold;
      color: #FFA635;
      text-align: right;

      &.black {
        color: #303133;
      }
    }
  }
}
</style>