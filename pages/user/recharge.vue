<template>
  <div class="container">
    <NavBar :title="$t('钻石充值')" />
    <div class="recharge">
      <div class="name">{{ userGold }}</div>
      <div class="text">{{ $t('我的钻石余额') }}</div>
      <div class="title">{{ $t('充值选项') }}</div>
      <div class="flex-wrap flex-y-center ">
        <div :class="amount === item.amount ? 'recharge_box recharge_box_active' : 'recharge_box'"
          v-for="(item, index) in list" :key="index" @click="amountClick(item)">
          <van-image class="money_img" width="42" height="16"
            src="https://img.pandascore.live/static/hot_selling_tags.png" />
          <div class="money_title">{{ item.gold }}{{ $t('钻石') }}</div>
          <div class="money_price">¥{{ item.amount }}</div>
        </div>
      </div>
      <div class="title">{{ $t('充值方式') }}</div>
      <div class="flex-y-center money_box">
        <van-image class="img" width="16" height="16" src="https://img.pandascore.live/static/Alipay.png" />
        {{ $t('') }}
      </div>
    </div>
    <div class="recharge_immediately">
      <van-button type="primary" class="recharge_buttom" @click="payByAlipay">¥{{ amount }}{{ $t('立即充值') }}</van-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
const list = ref([]) as any;
const userGold = ref(0);
const amount = ref();
const init = async () => {
  const { result, status } = await useRequest.get(
    `/java/orderpay/gold/list`
  );
  if (status === "success") {
    list.value = result.productList;
    amount.value = result.productList[0].amount;
    userGold.value = result.userGold;
  }
};
const amountClick = async (item: any) => {
  amount.value = item.amount
}
const payByAlipay = async (item: any) => {
  const { result, status } = await useRequest.get(
    `/java/orderpay/gold/list`, {
    productId: item.productId
  }
  );
  if (status === "success") {
  }
}
init();
</script>
<style lang="less" scoped>
.container {
  .recharge_immediately {
    margin: 1.7rem auto 0;
    text-align: center;
  }

  .recharge_buttom {
    width: 2.67rem;
    height: .50rem;
    background: #000000;
    border-radius: .25rem;
  }

  .money_box {
    .img {
      margin-right: .06rem;
    }

    margin-top: .35rem;
    margin-left: .43rem;
    font-weight: 500;
    font-size: .12rem;
    color: #303133;
    line-height: .17rem;
    text-align: left;
  }

  .recharge_box:nth-child(3n) {
    margin-right: 0;

  }

  .recharge_box_active {
    background: #550CEC;

    .money_price {
      color: #FFF !important;
    }

    .money_title {
      color: #FFF !important;
    }
  }

  .recharge_box {
    .money_img {
      position: absolute;
      top: -.06rem;
      left: 0;
    }

    .money_price {
      font-weight: 500;
      font-size: 14px;
      color: #FFA635;
      line-height: 20px;
      margin-top: .04rem;
    }

    .money_title {
      font-weight: 500;
      font-size: .14rem;
      color: #303133;
      line-height: .20rem;
      margin-top: .18rem;
    }

    position: relative;
    text-align: center;
    font-style: normal;
    margin-top: .16rem;
    margin-right: .08rem;
    width: 1.095rem;
    height: .80rem;
    border-radius: .10rem;
  }

  .title {
    font-weight: 500;
    font-size: .14rem;
    color: #303133;
    line-height: .20rem;
    text-align: left;
    margin-top: .31rem;
    margin-left: .07rem;
  }

  .text {
    font-weight: 500;
    font-size: .12rem;
    color: #303133;
    line-height: .17rem;
    text-align: left;
    margin-top: .02rem;
    margin-left: .19rem
  }

  .name {
    font-family: DINAlternate, DINAlternate;
    font-weight: bold;
    font-size: .34rem;
    color: #303133;
    line-height: .40rem;
    text-align: left;
    margin-left: .19rem
  }

  padding: .26rem .15rem;
}
</style>