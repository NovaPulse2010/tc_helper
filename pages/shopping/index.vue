<template>
    <div class="shopping">
        <img class="back" @click="backClick" src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png"
            alt="" srcset="">
        <!-- <NavBar title="" :type="15" /> -->
        <div class="shopping_content">
            <div class="shopping_title">{{ $t('金币商城') }}</div>
            <div class="shopping_text">{{ $t('挑选您喜欢的商品进行兑换噢') }}~</div>
            <div class="shopping_num flex-y-center">
                <img src="https://img.pandascore.live/static/shopicon.png" alt="" srcset="">
                {{ $t('我的金币') }}: {{ userGold && userGold.gold ? userGold.gold : 0 }}
            </div>
            <img class="pos_img" src="https://img.pandascore.live/static/shoplogo.png" alt="" srcset="">
        </div>
        <div class="commodity">
            <div class="flex release">
                <div class="release_name" @click="handleShopping('发布时间')">
                    {{ $t('发布时间') }}
                    <!-- <img v-if="releaseTime === 0" src="https://img.pandascore.live/default/171031851798684357.jpg"
                        alt="" srcset="">
                    <img v-else src="https://img.pandascore.live/default/171025124642480405.jpg" alt="" srcset=""> -->
                </div>
                <div class="release_name" @click="handleShopping('兑换数量')">
                    {{ $t('兑换数量') }}
                    <!-- <img v-if="exchange === 0" src="https://img.pandascore.live/default/171031851798684357.jpg" alt=""
                        srcset="">
                    <img v-else src="https://img.pandascore.live/default/171025124642480405.jpg" alt="" srcset=""> -->
                </div>
                <div class="release_name" @click="handleShopping('金币')">
                    {{ $t('金币') }}
                    <!-- <img v-if="species === 0" src="https://img.pandascore.live/default/171031851798684357.jpg" alt=""
                        srcset="">
                    <img v-else src="https://img.pandascore.live/default/171025124642480405.jpg" alt="" srcset=""> -->
                </div>
            </div>
            <ShoppingList ref="childComp" :pageIndex="pageIndex" :token="token" :lang="lang" :isFrom="isFrom"
                :goodsList="goodsList" :releaseTime="releaseTime" :exchange="exchange" :species="species"
                :finished="finished" @onLoadShopping="onLoadShopping" />
        </div>
    </div>
</template>
<script lang="ts" setup>
const userGold = ref();
const router = useRouter();
const route = useRoute();
const releaseTime = ref(0); //发布时间
const exchange = ref(0); //兑换数量
const species = ref(0); //金币
const token = useCookie("token");
const lang = useCookie("lang");
const pageIndex = ref(0)
const sysType = useCookie("sysType") || route.query.isFrom || route.query.is_From || 'M' as any;
sysType.value = route.query.isFrom == 'app' || route.query.is_From == 'app' ? 'APP' : 'M';
if (route.query.isFrom == 'app' || route.query.is_From == 'app') {
    token.value = route.query.token ? route.query.token as string : '';
    lang.value = route.query.lang ? route.query.lang as string : '';
}

const isFrom = ref(route.query.isFrom || route.query.is_From);
// const tokenApp = ref();
// const LanApp = ref();
// 第二步：定义与 ref 同名变量
const childComp = ref<any>();
// if (route.query.token) {
//     token.value = route.query.token;
//     tokenApp.value = route.query.token;
//     localStorage.setItem('tokenApp', tokenApp.value);
// }
// if (route.query.lan) {
//     lang.value = route.query.lan
//     LanApp.value = route.query.lan;
//     localStorage.setItem('LanApp', LanApp.value);
// }
const goodsList = ref([])
const finished = ref(false);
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

const handleShopping = (type: any) => {
    pageIndex.value = 1;
    childComp.value.goodsList = [];
    if (type == '发布时间') {
        releaseTime.value = releaseTime.value == 0 ? 1 : 0;
    } else if (type == '兑换数量') {
        exchange.value = exchange.value == 0 ? 1 : 0;
    } else {
        species.value = species.value == 0 ? 1 : 0;
    }
    const dateSort = releaseTime.value + ',' + exchange.value + ',' + species.value

    childComp.value.handleGoods(dateSort);

}
// 获取用户金币
const handleUserGold = async () => {
    const { result, status } = await useRequest.get("/java/user/userGold");
    if (status === "success") {
        userGold.value = result;
    }
};
const backClick = () => {
    if (route.query.isFrom == "app" || route.query.is_From == 'app') {
        var str = navigator.userAgent;
        if (str.includes('MarzApp')) {
            MarzApp.postMessage(JSON.stringify({ funcName: "callBack" }));
        }
    } else {
        router.push('/user');
    }
}
handleUserGold();
// handleGoodsLISH();

</script>

<style lang="less" scoped>
.back {
    width: 0.4rem;
    height: 0.4rem;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 999;
}

.release {
    padding-top: .22rem;
    margin-left: .20rem;
    padding-bottom: .22rem;

    .release_name {
        display: flex;
        align-items: center;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 12px;
        color: #000000;
        line-height: 17px;
        text-align: left;
        font-style: normal;
        margin-right: .4rem;

        img {
            width: .08rem;
            height: .06rem;
            margin-left: .04rem;
        }
    }
}

.shopping {
    // background: #F7F7F7;
    // height: 100%;
}

.commodity {
    height: 100vh;
    // height: 100%;
    background: #F7F7F7;
    border-radius: 20px 20px 0px 0px;
    margin-top: -.8rem;
    z-index: 9;
    position: relative;
}

.shopping_content {
    position: relative;
    padding: .4rem 0 0 .22rem;

    .pos_img {
        width: 1.82rem;
        height: 1.93rem;
        position: absolute;
        right: 0;
        top: 0;
        z-index: 99;

    }

    .shopping_num {
        margin-top: .1rem;
        padding: .03rem .08rem .04rem .05rem;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 12px;
        font-weight: 400;
        font-size: 12px;
        color: #68351F;
        line-height: 17px;
        text-align: left;
        font-style: normal;
        width: fit-content;

        img {
            width: .14rem;
            height: .08rem;
        }
    }

    font-family: PingFangSC,
    PingFang SC;

    .shopping_text {
        margin-top: .08rem;
        font-weight: 400;
        font-size: 12px;
        color: #967365;
        line-height: 17px;
        text-align: left;
        font-style: normal;
    }

    .shopping_title {
        font-family: AlimamaShuHeiTi;
        font-size: 28px;
        color: #68351F;
        line-height: 39px;
        text-align: left;
        font-style: normal;
    }

    background-image: url("https://img.pandascore.live/static/shopbg.png");
    background-repeat: no-repeat;
    background-size: cover;
    width: 100%;
    height: 2.45rem;
}
</style>