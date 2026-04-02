<template>
  <div class="container">
    <NavBar :title="$t('钻石明细')" />
    <van-list v-model:loading="loading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
      :finished-text="$t('没有更多了')" @load="onLoad">
      <div class="gold_record flex-x-between flex-y-center" v-for="(item, index) in list" :key="index">
        <div class="flex-col">
          <div class="gold_cate">{{ item.detailContent }}</div>
          <div class="gold_time">{{ lang == 'zh_CN' ? dayjs.unix(item.ctime).format('YYYY/MM/DD') :
            dayjs.unix(item.ctime).format('DD/MM/YYYY') }}</div>
        </div>
        <div class="flex-y-center">
          <img class="gold_icon" src="https://img.pandascore.live/static/diamonds_logo.png" alt="">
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
const pageIndex = ref(0);
const list = ref([]) as any;
const isEnd = ref(false);

const init = async () => {
  const { result, status } = await useRequest.get(
    `/java/user/getUserGoldDetail`,
    {
      pageIndex: pageIndex.value,
      payType: 'DIAMOND'
    }
  );
  if (status === "success") {
    console.log(11)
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
      color: #ffa635;

      &.black {
        color: #303133;
      }
    }
  }
}
</style>