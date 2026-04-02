<template>
    <div class="order">
        <NavBar :title="$t('订单确认')" :type="1" />
        <div class="order_img flex-y-center flex-wrap ">
            <img v-for="(item, index) in order.images" :key="index" :src="item" alt="" srcset="">
        </div>
        <div class="title">{{ $t('商品名称') }}</div>
        <div class="name">{{ order.goodsName }}</div>
        <div class="flex-y-center price">
            <div class="title">{{ $t('价格') }}</div>
            <div class="flex-x-between species_l">
                <div class="species">{{ order.goodsPrice * num }}<span>{{ $t('金币') }}</span></div>
                <div class="balance flex">
                    <img src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/171025756509717857.jpg" alt=""
                        srcset="">
                    {{ $t('可用余额：') }}{{ userGold && userGold.gold ? userGold.gold : 0 }}
                </div>
            </div>

        </div>
        <div class="flex-y-center price">
            <div class="price_title">{{ $t('数量') }}</div>
            <van-stepper v-model="num" integer />
        </div>
        <div class="flex-y-center price">
            <div class="price_title">{{ $t('姓名') }}</div>
            <van-field v-model="userName" :placeholder="$t('请填写收件人姓名')" />
        </div>
        <div class="flex-y-center price">
            <div class="price_title">{{ $t('联系方式') }}</div>
            <van-field v-model="mobile" :placeholder="$t('请填写联系方式')" />
        </div>
        <div class="flex-y-center price">
            <div class="price_title">{{ $t('收货地址') }}</div>
            <van-field v-model="address" :placeholder="$t('请填写收货地址')" type="textarea" maxlength="50" show-word-limit />
        </div>
        <div class="exchange flex-center" @click="payGoodsOrder">{{ $t('立即兑换') }}</div>
    </div>
</template>
<script lang="ts" setup>
const num = ref(1);
const value1 = ref();
const order = ref({});
const route = useRoute();
const userName = ref('');
const mobile = ref('');
const address = ref('');

const info = ref({});
const router = useRouter();
const { t } = useI18n();
const token = useCookie("token") || route.query.token || '' as any;
const errorCodeValue = ref();
const userGold = ref(0);
const lang = useCookie("lang") || route.query.lang || '' as any;
const sysType = useCookie("sysType") || route.query.isFrom || route.query.is_From || 'M' as any;
sysType.value = route.query.isFrom == 'app' || route.query.is_From == 'app' ? 'APP' : 'M';
if (route.query.isFrom == 'app' || route.query.is_From == 'app') {
    token.value = route.query.token ? route.query.token as string : '';
    lang.value = route.query.lang ? route.query.lang as string : '';
}
// const isFrom = ref(route.query.isFrom);

// if (route.query.goodsId) {
//     info.value = {
//         goodsId: route.query.goodsId,
//         goodsType: route.query.goodsType,
//         goodsName: route.query.goodsName,
//         num: route.query.num,
//         orderId: route.query.orderId,
//         totalMoney: route.query.totalMoney,
//         userGold: route.query.userGold
//     };
// }
// console.log(route.query.goodsId)
const goodsOrder = async () => {
    const { result, status, errorCode } = await useRequest.post("/java/orderpay/goodsOrder", {
        goodsId: route.query.goodsId,
        num: num.value
    });

    if (errorCode == 10001) {
        errorCodeValue.value = errorCode;
        showToast(t("每日最多兑换3次，请明天再来兑换吧"));
        return
    }
    if (errorCode == 10002) {
        errorCodeValue.value = errorCode;
        showToast(t("库存不足"));
        return
    }
    if (errorCode == 10003) {
        errorCodeValue.value = errorCode;
        showToast(t("金币余额不足"));
        return
    }
    if (status === "success") {
        info.value = result;
        info.value.userName = userName.value;
        info.value.mobile = mobile.value;
        info.value.address = address.value;
        await useRequest.post("/java/orderpay/payGoodsOrder", info.value);
        if (status === "success") {
            router.push(`/shopping/exchange?type=${true}&isFrom=${route.query.isFrom || route.query.is_From}`);
        }
    }
}
// 详情
const handleDetails = async () => {
    const { result, status } = await useRequest.get("/java/goods/details", {
        goodsId: route.query.goodsId,
    });
    if (status === "success") {
        order.value = result;
    }
};
const payGoodsOrder = async () => {
    if (errorCodeValue.value == 10001) {
        return showToast(t("每日最多兑换3次，请明天再来兑换吧"));
    }
    if (errorCodeValue.value == 10002) {
        return showToast(t("库存不足"));
    }
    if (errorCodeValue.value == 10003) {
        return showToast(t("金币余额不足"));
    }
    if (!userName.value || !mobile.value || !address.value) {
        return showToast(t("请填写完整信息"));
    }
    goodsOrder();
}
// 获取用户金币
const handleUserGold = async () => {
    const { result, status } = await useRequest.get("/java/user/userGold");
    if (status === "success") {
        userGold.value = result;
    }
};
handleUserGold();
handleDetails();

</script>
<style lang="less" scoped>
.order {
    .exchange {
        margin: 1rem auto 0;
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

    .van-field {
        background: #EFEFEF;
        border-radius: .06rem;
        // margin-left: .16rem;
    }

    .van-stepper {
        display: flex;
        align-items: center;
    }

    .price {
        align-items: center;

        .species_l {
            flex: 1;
            align-items: center;
        }

        .balance {
            align-items: center;
            font-weight: 600;
            font-size: .12rem;
            color: #A7511B;
            line-height: .17rem;
            text-align: left;
            font-style: normal;
            // margin-left: 1.09rem;

            img {
                width: .14rem;

                margin-right: .04rem;
                height: .14rem;
            }
        }

        .species {
            font-weight: 600;
            font-size: .20rem;
            color: #D4061F;
            line-height: .28rem;
            text-align: left;
            font-style: normal;
            margin-left: .16rem;

            span {
                font-weight: 600;
                font-size: .12rem;
                color: #D4061F;
                line-height: .17rem;
                text-align: left;
                font-style: normal;
                margin-left: .04rem;
            }
        }

        .price_title {
            width: .61rem;
            height: .17rem;
            font-weight: 400;
            font-size: .12rem;
            color: #000000;
            line-height: .17rem;
            // text-align: right;
            font-style: normal;
        }

        margin-top: .2rem;
    }

    .name {
        font-weight: 600;
        font-size: .14rem;
        color: #000000;
        line-height: .20rem;
        text-align: left;
        font-style: normal;
        margin-top: .08rem;
    }

    .title {
        margin-top: .14rem;
        font-weight: 400;
        font-size: .12rem;
        color: #909090;
        line-height: .17rem;
        text-align: left;
        font-style: normal;
    }

    .order_img {
        img {
            width: .52rem;
            height: .52rem;
            border-radius: .10rem;
            margin-right: .1rem;
        }
    }

    padding: .2rem .16rem;
    font-family: PingFangSC,
    PingFang SC;
}
</style>