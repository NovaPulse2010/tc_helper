<template>
  <div class="container">
    <!-- <NavBar :title="$t('金币明细')" /> -->
    <van-nav-bar :title="$t('金币明细')" left-text="返回" right-text="按钮" left-arrow bind:click-left="onClickLeft"
      bind:click-right="onClickRight" @click-right="handleJump('/user/redemption')" @click-left="onClickLeft">
      <template #left>
        <img src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png" alt="" class="nav_left">
      </template>
      <template #right>
        {{ $t('我的兑换') }}
      </template>
    </van-nav-bar>
    <div class="hy_permarket" @click="handleJump('/shopping')">
      <div class="coin">{{ $t('金币商城') }}</div>
      <div class="mall">{{ $t('挑选您喜欢的商品进行兑换噢') }}~</div>
    </div>
    <van-list v-model:loading="loading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
      :finished-text="$t('没有更多了')" @load="onLoad">
      <div class="gold_record flex-x-between flex-y-center" v-for="(item, index) in list" :key="index">
        <div class="flex-col">
          <div class="gold_cate">{{ item.detailContent }}</div>
          <div class="gold_time">{{ lang == 'zh_CN' ? dayjs.unix(item.ctime).format('YYYY/MM/DD') :
            dayjs.unix(item.ctime).format('DD/MM/YYYY') }}</div>
        </div>
        <div class="flex-y-center">
          <img class="gold_icon" src="https://img.pandascore.live/static/V06JnTFTXLjsk6oMRZmsX_33_33.png" alt="">
          <div :class="`${item.goldChange < 0 ? 'black' : ''} gold_num`">{{ item.goldChange > 0 ? '+' : '' }} {{
            item.goldChange }}
          </div>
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

  </div>
</template>
<script lang="ts" setup>
const dayjs = useDayjs();
const lang = useCookie("lang")
const loading = ref(true);
const pageIndex = ref(1);
const list = ref([]) as any;
const isEnd = ref(false);
const router = useRouter();
const onClickLeft = () => {
  history.back();
}
const handleJump = (url: string) => {
  router.push(url);
}
const init = async () => {
  const { result, status } = await useRequest.get(
    `/java/user/getUserGoldDetail`,
    {
      pageIndex: pageIndex.value,
      payType: 'GOLD'
    }
  );
  if (status === "success") {
    loading.value = false;
    list.value = list.value.concat(result.records);
    if (list.value.length === result.total) {
      isEnd.value = true;
    }
  }
};
const onLoad = () => {
  pageIndex.value = pageIndex.value + 1;
  init();
};
init();
</script>
<style lang="less" scoped>
.container {
  .nav_left {
    width: 0.4rem;
    height: 0.4rem;
  }

  .hy_permarket {
    margin: .14rem .12rem;
    width: 3.51rem;
    height: .88rem;
    background-image: url("https://img.pandascore.live/static/gold_bg.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    padding-top: .19rem;
    padding-left: .21rem;

    .mall {
      font-weight: 400;
      font-size: .12rem;
      color: #967365;
      line-height: 17px;
      font-style: normal;
      margin-top: .09rem;
    }

    .coin {
      font-family: AlimamaShuHeiTi;
      font-size: .22rem;
      color: #68351F;
      line-height: .30rem;
      font-style: normal;
      font-weight: bold;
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
      margin-right: 0.04rem;
    }

    .gold_num {
      font-size: 0.16rem;
      font-weight: bold;
      color: #ffa635;

      &.black {
        color: #303133;
      }
    }
  }
}
</style>