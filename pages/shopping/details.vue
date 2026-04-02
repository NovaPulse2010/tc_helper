<template>
    <div class="shopping_details" v-if="info">
        <img class="back" @click="backClick" src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png"
            alt="" srcset="">
        <van-swipe class="my-swipe" :autoplay="3000" indicator-color="white" height="375" lazy-render>
            <van-swipe-item v-for="(item, index) in info.images" :key="index">
                <img :src="item" class="img" />
            </van-swipe-item>
        </van-swipe>
        <div class="exchange_box">
            <div class="exchange flex-x-between">
                <div class="num">{{ info.goodsPrice }}<span>{{ $t('金币') }}</span></div>
                <div class="people flex-y-center">
                    <img src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/171025629769729602.jpg" alt=""
                        srcset="">
                    {{ $t('兑换人数：') }}{{ info.saleNum }}{{ $t('人') }}
                </div>
            </div>
            <div class="title">{{ info.goodsName }}</div>
            <div class="introduce flex-y-center">
                <div class="introducetitle">{{ $t('库存') }}</div>
                <div class="text">{{ info.goodsStock }}{{ $t('件') }}</div>
            </div>
            <div class="introduce flex-y-center">
                <div class="introducetitle">{{ $t('商品介绍') }}</div>
                <div class="text">{{ info.goodsDesc }}</div>
            </div>
            <div class="introduce flex-y-center">
                <div class="introducetitle">{{ $t('购买须知') }}</div>
                <div class="text">{{ info.purchaseNotes }}</div>
            </div>
        </div>

        <div class="look">{{ $t('看看其他商品') }}</div>
        <ShoppingList :detalis="111" @shoppingDetails="shoppingDetails" :goodsList="goodsList" :finished="finished"
            @onLoadShopping="onLoadShopping" />
        <div class="exchange_fix flex-x-between">
            <div class="service" @click="serviceContact">{{ $t('联系客服') }}</div>
            <div class="exchange" @click="shoppingOrder">{{ $t('立即兑换') }}</div>
        </div>
    </div>
</template>
<script lang="ts" setup>
const info = ref({});
const route = useRoute();
const goodsId = ref(route.query.goodsId);
const router = useRouter();
const token = useCookie("token");
const lang = useCookie("lang");
const sysType = useCookie("sysType") || route.query.isFrom || route.query.is_From || 'M' as any;
sysType.value = route.query.isFrom == 'app' || route.query.is_From == 'app' ? 'APP' : 'M';
if (route.query.isFrom == 'app' || route.query.is_From == 'app') {
    token.value = route.query.token ? route.query.token as string : '';
    lang.value = route.query.lang ? route.query.lang as string : '';
}
// const isFrom = ref(route.query.isFrom);

const shoppingDetails = (id: number) => {
    goodsId.value = id;
    // router.replace(`/shopping/details?goodsId=${id}`);
    handleDetails();
}
// 详情
const handleDetails = async () => {
    const { result, status } = await useRequest.get("/java/goods/details", {
        goodsId: goodsId.value,
    });
    if (status === "success") {
        info.value = result;
    }
};
const goodsList = ref([])
const finished = ref(false);
const pageIndex = ref(0)

const onLoadShopping = () => {
    pageIndex.value = pageIndex.value + 1;
    handleGoodsLISH();
}

// 商品列表
const handleGoodsLISH = async (dateSort: any) => {
    const { result, status } = await useRequest.get("/java/goods/list", {
        pageIndex: pageIndex.value,
        pageSize: 10000,
        dateSort
    });
    if (status === "success") {
        goodsList.value = [...result.records, ...goodsList.value];
        if (goodsList.value.length == result.total) {
            finished.value = true;
        }
    }
};
const shoppingOrder = async () => {
    if (route.query.isFrom == 'app' || route.query.is_From == 'app') {
        router.push(`/shopping/order?goodsId=${goodsId.value}&token=${token.value}&isFrom=${route.query.isFrom || route.query.is_From}&lang=${lang.value}`);
        return
    } else {
        router.push(`/shopping/order?goodsId=${goodsId.value}`)

    }
    // console.log(route.query.isFrom)
    // if (route.query.isFrom == "app") { // App
    //     const api = await useRequest.post("/java/orderpay/goodsOrder", {
    //         goodsId: goodsId.value,
    //         num: 1
    //     });
    //     console.log(api)
    //     return
    // }
    // 创建商品订单
    // showToast('111111111111111')
    // const { result, status } = await useRequest.post("/java/orderpay/goodsOrder", {
    //     goodsId: goodsId.value,
    //     num: 1
    // });
    // if (status === "success") {
    //     // showToast(result.goodsId);
    //     // console.log(status, result);

    //     // router.push(`/shopping/order?goodsId=${result.goodsId}&goodsType=${result.goodsType}&goodsName=${result.goodsName}&num=${result.num}&orderId=${result.orderId}&totalMoney=${result.totalMoney}&userGold=${result.userGold}`);
    //     // const obj = JSON.stringify(result)
    //     router.push({
    //         path: '/shopping/order', query: {
    //             goodsId: result.goodsId
    //             , goodsType: result.goodsType
    //             , goodsName: result.goodsName
    //             , num: result.num
    //             , orderId: result.orderId,
    //             totalMoney: result.totalMoney,
    //             userGold: result.userGold,
    //             isFrom: route.query.isFrom
    //         }
    //     });
    // }

}
const serviceContact = () => {
    // https://chat.ssrchat.com/service/f12eh9h
    window.location.href = 'https://line.me/R/ti/p/@220nsceo?oat_content=url&ts=04301435'
}
const backClick = () => {
    // console.log(route.query.isFrom)
    // if (route.query.isFrom == "app") {
    //     var str = navigator.userAgent;
    //     if (str.includes('MarzApp')) {
    //         MarzApp.postMessage(JSON.stringify({ funcName: "callBack" }));
    //     }
    // } else {
    router.push(`/shopping?isFrom=${route.query.isFrom || route.query.is_From}`);
    // }
}
if (info.value.goodsId !== goodsId.value) {
    handleDetails();
}
</script>
<style lang="less" scoped>
.img {
    width: 100%;
    height: 100%;
}

.back {
    width: 0.4rem;
    height: 0.4rem;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 999;
}

.shopping_details {
    padding-bottom: .8rem;
}

.exchange_fix {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: .8rem;
    align-items: center;
    background: #fff;
    padding: 0 .12rem;

    .service {
        width: 1.72rem;
        height: .44rem;
        background: #FFFFFF;
        border-radius: .24rem;
        border: 1px solid #DDDDDD;
        font-weight: 600;
        font-size: .14rem;
        color: #909090;
        line-height: .44rem;
        text-align: center;
        font-style: normal;
    }

    .exchange {
        width: 1.72rem;
        height: .44rem;
        background: #00AAFB;
        border-radius: .24rem;
        border-radius: .22rem;
        font-family: PingFangSC, PingFang SC;
        font-weight: 600;
        font-size: .14rem;
        color: #FFFFFF;
        line-height: .20rem;
        text-align: right;
        font-style: normal;
        line-height: .44rem;
        text-align: center;
    }
}

.look {
    margin-top: .22rem;
    margin-left: .12rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: .12rem;
    color: #000000;
    line-height: .17rem;
    text-align: left;
    font-style: normal;
    margin-bottom: .14rem;
}

.exchange_box {
    font-family: PingFangSC, PingFang SC;

    .introduce {
        margin-top: .16rem;

        .text {
            flex: 1;
            font-weight: 400;
            font-size: .12rem;
            color: #000000;
            line-height: .17rem;
            margin-left: .16rem;
            font-style: normal;
        }

        .introducetitle {
            font-weight: 400;
            font-size: .12rem;
            color: #909090;
            // line-height: 17px;
            font-style: normal;
        }
    }

    .title {
        font-weight: 600;
        font-size: .18rem;
        color: #000000;
        line-height: .25rem;
        text-align: left;
        font-style: normal;
        margin-top: .1rem;
    }

    .exchange {
        .people {
            font-weight: 400;
            font-size: .12rem;
            color: #CA6220;
            line-height: .17rem;
            text-align: center;
            font-style: normal;

            img {
                width: .12rem;
                margin-right: .02rem;
                height: .12rem;
            }
        }

        .num {
            span {
                font-weight: 600;
                font-size: .12rem;
                color: #D4061F;
                line-height: .17rem;
                text-align: left;
                font-style: normal;
                margin-left: .06rem;
            }

            font-weight: 600;
            font-size: .24rem;
            color: #D4061F;
            line-height: .33rem;
            text-align: left;
            font-style: normal;
        }
    }

    padding: .1rem .12rem;
    border: 1px dashed #EFEFEF;
}

.my-swipe .van-swipe-item {
    color: #fff;
    font-size: .20rem;
    line-height: 1.50rem;
    text-align: center;
    background-color: #fff;
}
</style>