<template>
    <div class="redemption" :style="list.length > 4 ? 'height: 100%' : 'height: 100vh'">
        <NavBar :title="$t('我的兑换')" :type="14" :routePash="route.query.isFrom || route.query.is_From" />
        <van-list v-model:loading="fetchLoading" :loading-text="$t('加载中')" :immediate-check="false" :finished="isEnd"
            :finished-text="$t('没有更多了')" @load="onLoad">
            <div class="redemption_conent" v-for="(item, index) in list" :key="index">
                <div class="my_redemption flex">
                    <img :src="item.images" alt="" srcset="">
                    <div class="conent">
                        <div class="title">{{ item.goodsName }}</div>
                        <div class="trackingNumber text_over" v-if="item.trackingNumber">{{ item.goodsType == 1 ?
                            $t('物流单号') :
                            $t('虚拟卡号') }} ： {{ item.trackingNumber }}</div>
                        <div class="species flex-x-between">
                            <div class="num">x{{ item.num }}</div>
                            <div class="gold">{{ item.gold }}<span>{{ $t('金币') }}</span></div>
                        </div>
                    </div>
                </div>
                <div class="exchange flex-x-between">
                    <div class="time">{{ dateFormat1(item.ctime) }}</div>
                    <div class="active" v-if="item.orderStatus === 4">
                        <img src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/170962995370091177.jpg" alt=""
                            srcset="">
                        {{ $t('兑换成功') }}
                    </div>
                    <div class="active active_zh" v-if="item.orderStatus === 2">
                        <img src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/171031488397059479.jpg" alt=""
                            srcset="">
                        {{ $t('兑换中') }}
                    </div>
                    <div class="active active_tu" v-if="item.orderStatus === 3">
                        <img src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/171031480296024990.jpg" alt=""
                            srcset="">
                        {{ $t('已退单') }}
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
const list = ref([]);
const isEnd = ref(false);
const fetchLoading = ref(false);
const pageIndex = ref(1);
const route = useRoute();
const token = useCookie("token") || route.query.token || '' as any;
const lang = useCookie("lang") || route.query.lang || 'zh_CN' as any;
const sysType = useCookie("sysType") || route.query.isFrom || route.query.is_From || 'M' as any;
sysType.value = route.query.isFrom == 'app' || route.query.is_From == 'app' ? 'APP' : 'M';
if (route.query.isFrom == 'app' || route.query.is_From == 'app') {
    token.value = route.query.token ? route.query.token as string : '';
    lang.value = route.query.lang ? route.query.lang as string : '';
}

// 用户购买的兑换
const init = async () => {
    const { result, status } = await useRequest.get("/java/user/order/list", {
        pageIndex: pageIndex.value,
        pageSize: 10
    });
    if (status === "success") {
        fetchLoading.value = false;
        if (result && result.records.length > 0) {
            list.value = list.value.concat(result.records);
        } else {
            isEnd.value = true;
        }
        // if (result.records && result.records.length > 0) {
        //     list.value = list.value.concat(result.records);
        //     fetchLoading.value = false;
        //     pageIndex.value++;
        // } else {
        //     isEnd.value = true;
        //     fetchLoading.value = true;
        //     pageIndex.value = 0;
        // }
    }
};
const dateFormat1 = (time = new Date().getTime()) => { //YYYY/MM/DD
    const _time = time.toString().length > 10 ? time : time * 1000
    var date = new Date(_time);
    var Y = date.getFullYear();
    var M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1);
    var D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate());
    var h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours());
    var m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes());
    var s = (date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds());
    // let strDate = `${Y}-${M}-${D}`
    let strDate = `${Y}/${M}/${D} ${h}:${m}:${s}`
    return strDate;
}
// handleOrder();
const onLoad = () => {
    pageIndex.value = pageIndex.value + 1;
    init();
};
nextTick(() => {
    init();

})

</script>

<style lang="less" scoped>
.redemption {
    font-family: PingFangSC, PingFang SC;

    .redemption_conent {
        margin-bottom: .12rem;

        .exchange {
            .active_tu {
                color: #666666 !important;
            }

            .active_zh {
                color: #1677FF !important;
            }

            .active {
                display: flex;
                align-items: center;

                img {
                    width: .12rem;
                    height: .12rem;
                    margin-right: .04rem;
                }

                font-weight: 400;
                font-size: .12rem;
                color: #52C41A;
                line-height: .17rem;
                text-align: center;
                font-style: normal;
            }

            .time {
                font-weight: 400;
                font-size: .12rem;
                color: #909090;
                line-height: .17rem;
                text-align: left;
                font-style: normal;
            }

            margin-top: .11rem;
        }

        .my_redemption {
            padding-bottom: .14rem;
            border-bottom: 1px solid #EFEFEF;

            img {
                width: .88rem;
                height: .88rem;
                border-radius: .08rem;
            }

            .conent {
                flex: 1;

                .species {

                    .gold {
                        span {
                            font-weight: 400;
                            font-size: .12rem;
                        }

                        font-weight: 600;
                        font-size: .18rem;
                        color: #000000;
                        line-height: .25rem;
                        text-align: center;
                        font-style: normal;
                    }

                    .num {
                        font-weight: 400;
                        font-size: .12rem;
                        color: #909090;
                        line-height: .17rem;
                        text-align: left;
                        font-style: normal;
                    }

                    margin-top: .23rem;
                }

                .trackingNumber {
                    font-weight: 400;
                    font-size: .14rem;
                    color: #ccc;
                    line-height: .20rem;
                    text-align: left;
                    font-style: normal;
                    // margin: .1rem;
                    margin-top: .03rem;
                }

                .title {
                    font-weight: 600;
                    font-size: .14rem;
                    color: #000000;
                    line-height: .20rem;
                    text-align: left;
                    font-style: normal;
                }

                margin-left: .1rem;
            }
        }

        width: 3.47rem;
        height: 1.56rem;
        background: #FFFFFF;
        border-radius: .12rem;
        padding: .12rem;
    }

    background: #F7F7F7;
    padding: .14rem;
}
</style>
