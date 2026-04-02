<template>
    <div class="exchange">
        <img class="bg" v-if="type" src="https://img.pandascore.live/static/exchange_successful.png" alt="" srcset="">
        <img class="bg" v-else src="https://img.pandascore.live/static/Exchange_failed.png" alt="" srcset="">
        <div class="title">{{ $t('兑换成功') }}</div>
        <div class="text">{{ $t('可在个人中心-[我的兑换]中查看') }}</div>
        <div class="browse flex-center" @click="jumpPage('/shopping')">{{ $t('继续浏览商品') }}</div>
        <div class="goto flex-center" @click="jumpPage('/user/redemption')">{{ $t('前往我的兑换') }}</div>
    </div>
</template>
<script lang="ts" setup>
const router = useRouter();
const route = useRoute();
const type = ref(route.query.type);
// console.log(type.value)
const jumpPage = (path: string) => {
    // console.log(path)
    if (route.query.isFrom == 'app' || route.query.is_From == 'app') {
        router.replace(`${path}?isFrom=${route.query.isFrom || route.query.is_From}`)
        return
    }
    router.replace(path)
}
// localStorage.removeItem("tokenApp");
// localStorage.removeItem("LanApp");
</script>
<style lang="less" scoped>
.exchange {
    font-family: PingFangSC, PingFang SC;
    position: relative;

    .bg {
        position: absolute;
        top: 0;
        left: 0;
        height: 3.26rem;
        z-index: -1;
    }

    .goto {
        width: 2.08rem;
        height: .46rem;
        background: #FFFFFF;
        border-radius: .23rem;
        border: 1px solid #F0F0F0;
        font-weight: 600;
        font-size: .14rem;
        color: #909090;
        line-height: .20rem;
        text-align: right;
        font-style: normal;
        margin: .2rem auto 0;

    }

    .browse {
        margin: .44rem auto 0;
        width: 2.08rem;
        height: .44rem;
        background: #00AAFB;
        border-radius: .24rem;
        font-weight: 600;
        font-size: .14rem;
        color: #FFFFFF;
        line-height: .20rem;
        text-align: right;
        font-style: normal;
    }

    .text {
        font-weight: 400;
        font-size: .14rem;
        color: #909090;
        line-height: .20rem;
        text-align: right;
        font-style: normal;
        text-align: center;
        margin-top: .06rem;

    }

    .title {
        padding-top: 2.4rem;
        font-weight: 600;
        font-size: .16rem;
        color: #000000;
        line-height: .22rem;
        text-align: right;
        font-style: normal;
        text-align: center;
    }
}
</style>