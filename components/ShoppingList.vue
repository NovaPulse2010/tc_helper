<template>
    <!-- <van-pull-refresh v-model="refreshing" @refresh="onRefresh"> -->
    <van-list v-model:loading="loading" :finished="finished" :loading-text="$t('加载中')" :finished-text="$t('没有更多了')"
        @load="onLoadShopping">
        <div class="shopping_list flex-wrap flex-y-center">
            <div class="species_conent" v-for="(item, index) in goodsList" :key="index"
                @click="shoppingDetails(item.goodsId)">
                <img :src="item.images" alt="" srcset="">
                <div class="title text_over">{{ item.goodsName }}</div>
                <div class="species flex-x-between ">
                    <div class="num">{{ item.goodsPrice }}<span>{{ $t('金币') }}</span></div>
                    <div class="number" v-if="item.soldOut">{{ $t('已售罄') }}</div>
                    <div class="number" v-else>{{ item.saleNum }}{{ $t('人已兑') }}</div>
                </div>
            </div>
        </div>

    </van-list>
    <!-- </van-pull-refresh> -->
</template>
<script lang="ts" setup>
const router = useRouter();

// const goodsList = ref([]) as any;
const loading = ref(false);
// const finished = ref(false);
// const refreshing = ref(false);
// const pageIndex = ref(1);

const props = defineProps({
    detalis: Number,
    isFrom: String,
    token: String,
    lang: String,
    finished: Boolean,
    goodsList: Array,
    // pageIndex: {
    //     type: Number,
    //     default: 1,
    // },
});


// 第二步：暴露方法
// defineExpose({ goodsList })
// const onRefresh = () => {
//     // 清空列表数据
//     finished.value = false;

//     // 重新加载数据
//     // 将 loading 设置为 true，表示处于加载状态
//     loading.value = true;
//     // handleGoods();
// };
const emit = defineEmits(['shoppingDetails', 'onLoadShopping']);
const shoppingDetails = (goodsId: any) => {
    if (props.detalis) {
        emit('shoppingDetails', goodsId);

    } else {
        if (props.isFrom === 'app') {
            router.push(`/shopping/details?goodsId=${goodsId}&token=${props.token}&isFrom=${props.isFrom}&lang=${props.lang}`);
            return
        }
        router.push(`/shopping/details?goodsId=${goodsId}`);

    }
}
const onLoadShopping = () => {
    // pageIndex.value = props.pageIndex + 1;
    // handleGoods();
    emit('onLoadShopping')
};
// handleGoods();
</script>
<style lang="less" scoped>
.shopping_list {
    padding: 0 .12rem;
    // background: #F7F7F7;
    font-family: PingFangSC, PingFang SC;

    .species {
        padding: .1rem;
        align-items: center;

        .number {
            width: .6rem;
            font-weight: 400;
            font-size: .12rem;
            color: #9C9C9C;
            line-height: .17rem;
            text-align: center;
            font-style: normal;
        }

        .num {
            font-weight: 600;
            font-size: .18rem;
            color: #D4061F;
            line-height: .25rem;
            text-align: left;
            font-style: normal;

            span {
                margin-left: .02rem;
                font-weight: 400;
                font-size: .12rem;
                color: #D4061F;
                line-height: .17rem;
                text-align: left;
                font-style: normal;
            }
        }
    }

    .species_conent:nth-child(2n) {
        margin-right: 0;
    }

    .species_conent {
        background: #FFFFFF;
        border-radius: .2rem;
        margin-right: .11rem;
        margin-bottom: .12rem;

        .title {
            width: 1.7rem;
            font-weight: 600;
            font-size: .14rem;
            color: #000000;
            line-height: .20rem;
            text-align: left;
            font-style: normal;
            // margin: .1rem;
            padding-left: .1rem;
        }

        img {
            width: 1.70rem;
            height: 1.70rem;
            border-radius: .2rem .2rem 0 0;
        }
    }
}
</style>
