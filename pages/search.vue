<template>
    <div>
        <van-search v-model="keyword" show-action shape="round" clearable
            left-icon="https://img.pandascore.live/default/170325339781852804.jpg" :action-text="$t('取消')"
            :placeholder="$t('输入关键字进行搜索')" @search="onSearch" @cancel="onCancel" />
        <div class="search" v-if="!keyword">
            <div class="flex-x-between history" v-if="historyList.length > 0">
                <div>{{ $t('搜索历史') }}</div>
                <img @click="deleteHistoryList"
                    src="https://rbbf.oss-ap-northeast-1.aliyuncs.com/default/171042140170555874.jpg" alt=""
                    srcset="" />
            </div>
            <div class="history_conent flex-wrap flex-y-center" v-if="historyList.length > 0">
                <div class="history_name" v-for="(item, index) in historyList" :key="index" @click="historyClick(item)">
                    {{ item }}</div>
            </div>
            <img class="popular"
                :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/171153619596630246.jpg' : 'https://img.pandascore.live/static/iconhot.png'"
                alt="" srcset="">
            <div class="popular_conent">
                <div class="flex popular_text" v-for="(item, index) in hotList" :key="index">
                    <div v-for="(items, indexs) in popularImgList" :key="indexs">
                        <img v-if="index == indexs" :src="items.img" alt="" srcset="">
                    </div>
                    <NuxtLink :to="`/news/${item.newsId}?nid=${item.nid}&newsType=${item.newsType}`" style="flex: 1;">
                        <div class="text text_over f14">{{ item.title }}</div>
                    </NuxtLink>
                </div>
            </div>
        </div>
        <div class="search_conent" v-else>
            <!-- <van-tabs class="match_tab" shrink v-model:active="searchId" swipeable animated color="#000" line-width="22"
                line-height="4" @change="handleChangeGame">
                <van-tab :title="item" v-for="(item, index) in searchList" :key="index" :name="$t(item)"></van-tab>
            </van-tabs> -->
            <!-- 用户 -->
            <div class="user" v-if="searchId == '全部' || searchId == '用户'">
                <div class="flex-x-between more" v-if="searchId == '全部'" @click="handleClick('用户')">
                    <div class="title">{{ $t('用户') }}</div>
                    <div class="flex-y-center text">{{ $t('更多') }}<img
                            src="https://img.pandascore.live/default/1699237370111moent.png" alt="" srcset=""></div>
                </div>
                <div :class="searchId == '用户' ? 'user_box user_box_stype' : 'user_box '">
                    <div class="user_list" v-for="(item, index) in usersList" :key="index">
                        <img :src="item.avatar" alt="" srcset="">
                        <div class="user_left">
                            <div class="title">{{ item.name }}</div>
                            <div class="text">{{ item.description }}</div>
                        </div>
                        <div class="interest">{{ $t('关注') }}</div>
                    </div>
                </div>
            </div>
            <!-- 赛程 -->
            <div class="course" v-if="searchId == '全部' || searchId == '赛程'">
                <div class="flex-x-between more" v-if="searchId == '全部'" @click="handleClick('赛程')">
                    <div class="title">{{ $t('赛程') }}</div>
                    <div class="flex-y-center text">{{ $t('更多') }}<img
                            src="https://img.pandascore.live/default/1699237370111moent.png" alt="" srcset=""></div>
                </div>
                <div class="match_list_card flex-col" v-for="(it, ind) in courseList" :key="ind"
                    @click.stop="handleDetail(it)">
                    <div class="flex-x-between">
                        <div class="flex-y-center">
                            <img class="game_icon" :src="it.gameIcon" alt="">
                            <div class="fw flex-y-center f14">
                                {{ dayjs.unix(it.startTime).format('HH:mm') }}
                                <div style="max-width:1.2rem" class="text_over">{{ gameId > 200 ?
                                    it.leagueName : it.seriesName }}</div>
                                <div v-if="it.bo > 0" style="margin-left:0.06rem">BO{{ it.bo }}</div>
                            </div>
                            <!-- pro -->
                            <img class="label_icon" v-if="it.hasPro"
                                src="https://img.pandascore.live/static/KONKIjSEK1dZLnr5AfNPX_66_48.png" alt="">
                            <!-- 方案 -->
                            <img class="label_icon" v-if="it.hasPlan"
                                :src="lang == 'zh_CN' ? 'https ://img.pandascore.live/static/85GHqoeqTjWjbhUl1iImK_66_48.png' : 'https://img.pandascore.live/static/scheduleplanicon.png'"
                                alt="">
                            <!-- 主播解说 -->
                            <img class="label_icon" v-if="it.iconType === 1 && gameId >= 200"
                                src="https://img.pandascore.live/static/R4qFg8BAh-CLoPooT1g5o_66_48.png" alt="">
                            <!-- 视频直播 -->
                            <img class="label_icon" v-if="it.iconType === 2 && gameId >= 200"
                                src="https://img.pandascore.live/static/NkyjrHCsAG5Qte6YVfqA1_66_48.png" alt="">
                            <!-- 体育动画直播 -->
                            <img class="label_icon" v-if="it.iconType === 3 && gameId >= 200"
                                src="https://img.pandascore.live/static/i8UuX7HPCyuUZp3LOmqnY_66_48.png" alt="" />
                            <!--电竞动画直播 -->
                            <img class="esports_icon" v-if="it.iconType === 3 && 200 >= gameId"
                                src="https://img.pandascore.live/static/ab88FOL036rGjzr7_nH-n_48_48.png" alt="" />
                        </div>
                        <!-- 未开始 -->
                        <div class="flex-y-center f12 eee" v-if="it.status === 1">
                            {{ $t('未开始') }}
                        </div>
                        <!-- 进行中 -->
                        <div class="flex-y-center f12" v-if="it.status === 2">
                            <img class="play_icon" src="https://img.pandascore.live/static/iHwKqqrwUqEp_7w35imY8_36_36.png"
                                alt="">
                            <div v-if="gameId > 200">
                                {{ stateFilter(it) }}
                            </div>
                            <template v-else-if="it.round">
                                <span>{{ $t('第') }}{{ it.round }}{{ $t('局') }}</span>
                                <span v-if="gameId === 2" class="shessFontShowWink">{{ $t('第') }}{{ it.roundNum }}{{
                                    $t('回合') }}</span>
                                <span v-else class="shessFontShowWink">{{ formatTime(it.gameTime) }}</span>
                            </template>
                            <span v-else>{{ $t('进行中') }}</span>
                        </div>
                        <!-- 已结束 -->
                        <div class="flex-y-center f12 eee" v-if="it.status === 3">
                            {{ $t('已结束') }}
                        </div>
                    </div>
                    <div class="flex-row flex-1">
                        <div class="card_side flex-center flex-col">
                            <img class="team_logo" :src="it.homeLogo || 'https://img.pandascore.live/default/player.png'"
                                alt="">
                            <div class="team_name text_over"
                                :style="{ color: it.winTeam === it.home ? '#C6833A' : '#303133' }">{{
                                    it.homeName }}
                            </div>
                        </div>
                        <div class="card_center flex-center flex-col">
                            <!--未开始 关注列表 -->
                            <div class="flex-center flex-col" v-if="it.status === 1" @click.stop="handleAttention(it)">
                                <img class="attention_icon"
                                    :src="it.isAttention ? 'https://img.pandascore.live/static/uff_zg8pSWdZm3OcfkGrt_48_45.png' : 'https://img.pandascore.live/static/9Evl0PRrKwJqvshfTybDn_48_45.png'"
                                    alt="">
                                <div class="score_text" v-if="it.homeWinRate">{{ (it.homeWinRate * 100).toFixed(0) }}%
                                    {{ $t('胜率') }}
                                    {{ (it.awayWinRate * 100).toFixed(0) }}%</div>
                                <div class="score_text" v-else>{{ $t('关注比赛') }}</div>
                            </div>
                            <template v-else>
                                <!-- 比分第一排 -->
                                <div class="flex-y-center w100">
                                    <div class="card_source_side flex-y-center flex-x-end flex-1">
                                        <img class="trophy_icon" v-if="it.winTeam === it.home"
                                            src="https://img.pandascore.live/static/AMK5Md_1VyWq7Y6t31UjA_48_48.png"
                                            alt="">
                                        <div class="red_card" v-if="it.blueRedCard">{{ it.blueRedCard }}</div>
                                        <div class="yellow_card" v-if="it.blueYellowCard">{{ it.blueYellowCard }}</div>
                                    </div>
                                    <!-- 体育 -->
                                    <template v-if="gameId > 200">
                                        <div class="card_source_num flex-center">{{ it.homeScore }} - {{ it.awayScore }}
                                        </div>
                                    </template>
                                    <template v-else>
                                        <div class="card_source_num flex-center" v-if="it.status === 2">{{ it.homeKill
                                        }}
                                            - {{ it.awayKill }}</div>
                                        <div class="card_source_num flex-center" v-else>{{ it.homeScore }} -
                                            {{ it.awayScore }}</div>
                                    </template>
                                    <div class="card_source_side flex-y-center flex-1">
                                        <div class="yellow_card" v-if="it.redYellowCard">{{ it.redYellowCard }}</div>
                                        <div class="red_card" v-if="it.redRedCard">{{ it.redRedCard }}</div>
                                        <img class="trophy_icon" v-if="it.winTeam === it.away"
                                            src="https://img.pandascore.live/static/AMK5Md_1VyWq7Y6t31UjA_48_48.png"
                                            alt="">
                                    </div>
                                </div>
                                <!-- 比分第二排 -->
                                <template v-if="it.status === 2">
                                    <div class="score_text" v-if="gameId === 202">{{ it.blueFirstHalfScore }} {{
                                        $t('半场') }}
                                        {{ it.redFirstHalfScore }} {{ it.blueCornerKick }} {{ $t('角球') }} {{
                                            it.redCornerKick }}
                                    </div>
                                    <div class="score_text" v-else-if="gameId === 201">{{ it.blueThreePointGoals }} {{
                                        $t('三分球') }}
                                        {{ it.redThreePointGoals }}</div>
                                    <div class="score_text" v-else>{{ it.homeScore }} {{ $t('全场') }} {{ it.awayScore }}
                                    </div>
                                </template>
                            </template>

                        </div>
                        <div class="card_side flex-center flex-col">
                            <img class="team_logo" :src="it.awayLogo || 'https://img.pandascore.live/default/player.png'"
                                alt="">
                            <div class="team_name text_over"
                                :style="{ color: it.winTeam === it.away ? '#C6833A' : '#303133' }">{{ it.awayName
                                }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 资讯 -->
            <div class="information" v-if="searchId == '全部' || searchId == '资讯'">
                <div class="flex-x-between more" v-if="searchId == '全部'" @click="handleClick('资讯')">
                    <div class="title">{{ $t('资讯') }}</div>
                    <div class="flex-y-center text">{{ $t('更多') }}<img
                            src="https://img.pandascore.live/default/1699237370111moent.png" alt="" srcset=""></div>
                </div>
                <template v-for="(item, index) in newsList" :key="index">
                    <NuxtLink class="info_card flex-row" :to="`/news/${item.newsId}`">
                        <img class="info_img" :src="item.coverUrl" alt="">
                        <div class="flex-col flex-x-between">
                            <div class="info_title">{{ item.title }}</div>
                            <div class="flex-y-center info_bot">
                                <div class="info_source">{{ item.userName }}</div>
                                <div class="flex-y-center info_comment">
                                    <img class="info_icon"
                                        src="https://img.pandascore.live/static/YUiXdO3tV6z8rE0Ulr9lr_30_33.png" alt="">
                                    {{ item.commentCount }}
                                </div>
                                <div class="flex-y-center info_zan">
                                    <img class="info_icon"
                                        src="https://img.pandascore.live/static/nNm7BrtMO7SFwH5GJ3VPS_30_33.png" alt="">
                                    {{ item.likeCount }}
                                </div>
                            </div>
                        </div>
                    </NuxtLink>
                </template>
            </div>
        </div>

    </div>

</template>

<script lang="ts" setup>
const { t } = useI18n();
const keyword = ref('')
const searchId = ref('资讯')
const searchList = ref(['全部', '资讯', '赛程', '用户'])
const hotList = ref([]) as any
const courseList = ref([])
const usersList = ref([])
const newsList = ref([])
const gameId = ref()
const dayjs = useDayjs();
const historyList = ref([]) as any
const lang = useCookie("lang")
const router = useRouter()

const popularImgList = ref([
    {
        img: 'https://img.pandascore.live/images/c5e3177b-99fb-4a5e-b2b7-b10079afc43a_12_24.png'
    }, {
        img: 'https://img.pandascore.live/images/6f2745cc-3b31-4c23-8427-571290953a11_26_24.png'
    }, {
        img: 'https://img.pandascore.live/images/2d54b869-8553-4fd4-b1c7-91f3954ebd4b_24_24.png'
    }, {
        img: 'https://img.pandascore.live/images/588c3575-3962-4304-a6b6-eff1aa19c004_24_24.png'
    }, {
        img: 'https://img.pandascore.live/images/b70fda66-b665-4b76-9088-48021578a80f_26_24.png'
    }, {
        img: 'https://img.pandascore.live/images/a6e66e19-9d93-4ae7-863c-1449a31258b6_26_24.png'
    }, {
        img: 'https://img.pandascore.live/images/f79bdf1d-72f6-4208-92d5-bf80a1d0365d_24_24.png'
    }, {
        img: 'https://img.pandascore.live/images/6e5ec773-285e-4304-88ac-915360deb9aa_26_24.png'
    }, {
        img: 'https://img.pandascore.live/images/a3efa934-64dd-488d-a5fe-174c9fbd7482_26_24.png'
    }, {
        img: 'https://img.pandascore.live/images/94420db2-1a7f-4b9a-bb80-8f292ea300cf_38_24.png'
    }
])
const handleClick = (type: any) => {
    searchId.value = type
}
// 联赛关键字搜索
const searchMatchs = async () => {
    const { result, status } = await useRequest.get("/java/search/searchMatchs", { keyword: keyword.value });
    if (status === "success") {
        courseList.value = result;
    }
}
// 资讯关键字搜索
const searchNews = async () => {
    const { result, status } = await useRequest.get("/java/search/searchNews", { keyword: keyword.value });
    if (status === "success") {
        newsList.value = result;
    }
}
// 用户关键字搜索
const searchUsers = async () => {
    const { result, status } = await useRequest.get("/java/search/searchUsers", { keyword: keyword.value });
    if (status === "success") {
        usersList.value = result;
    }
}
// 切换
const handleChangeGame = () => {
    if (searchId.value == '赛程') {
        searchMatchs()
    } else if (searchId.value == '用户') {
        searchUsers()
    } else if (searchId.value == '资讯') {
        searchNews()
    } else if (searchId.value == '全部') {
        onSearch()
    }
    //   loading.value = true;
    //   date.value = "";
    //   list.value = [];
    //   calendar.value = [];
    //   isEnd.value = false;
    //   handleMatchList();
};
// 热门资讯
const handleHot = async () => {
    const { result, status } = await useRequest.get("/java/news/getHotNews", {});
    if (status === "success") {
        hotList.value = result.news;
    }
};
// 搜索
const onSearch = async () => {
    historyList.value.push(keyword.value)
    historyList.value = [...new Set(historyList.value)]
    localStorage.setItem("historyList", JSON.stringify(historyList.value));
    const { result, status } = await useRequest.get("/java/search/searchAll", { keyword: keyword.value });
    if (status === "success") {
        usersList.value = result.users
        courseList.value = result.matchs
        newsList.value = result.news
    }
}
// 取消搜索
const onCancel = () => history.back();
// 删除搜索的内容
const deleteHistoryList = () => {
    historyList.value = []
    localStorage.setItem("historyList", JSON.stringify(historyList.value));
}
// 搜索历史 搜索
const historyClick = (item: any) => {
    keyword.value = item
    onSearch()
}
// 关注
const handleAttention = async (e: any) => {
    if (!token.value) {
        showToast(t("请先登录, 再进行操作"));
        router.push("/login");
    } else {
        const { status } = await useRequest.post("/java/match/attention", {
            gameId: e.gameId,
            matchId: e.matchId,
            // userId: userId.value,
            attention: e.isAttention ? false : true,
        });
        if (status === "success") {
            if (e.isAttention) {
                showToast(t("取消关注成功"));
            } else {
                showToast(t("关注成功"));
            }
            list.value = list.value.map((item: any) => {
                if (item.matchId === e.matchId) {
                    item.isAttention = !item.isAttention;
                }
                return item;
            });
        }
    }
};
// 打开详情
const handleDetail = (e: any) => {
    if (e.roomId) {
        router.push(
            `/live/${e.roomId}`
        );
        return
    }
    router.push(`/detail/${e.matchId}?game_id=${e.gameId}`);
};
handleHot();
onMounted(() => {
    if (localStorage.getItem("historyList")) {
        historyList.value = [...new Set(JSON.parse(localStorage.getItem("historyList")))]
    }
})

</script>

<style lang="less" scoped>
.search_conent {
    background: #F5F7FA;
    font-family: PingFangSC-Medium, PingFang SC;

    .information {
        background: #fff;
    }

    .course {
        background: #fff;
        margin-top: .1rem;
    }

    .info_card {
        width: 100%;
        height: 0.94rem;
        padding: 0.1rem 0.14rem;
        border-bottom: solid 1px #f2f2f2;

        .info_img {
            width: 1.12rem;
            height: 0.74rem;
            object-fit: cover;
            margin-right: 0.12rem;
        }

        .info_title {
            font-size: 0.12rem;
            font-weight: 500;
            color: #303133;
            text-overflow: -o-ellipsis-lastline;
            overflow: hidden; //溢出内容隐藏
            text-overflow: ellipsis; //文本溢出部分用省略号表示
            display: -webkit-box; //特别显示模式
            -webkit-line-clamp: 2; //行数
            line-clamp: 2;
            width: 2.23rem;
            -webkit-box-orient: vertical; //盒子中内容竖直排列
        }

        .info_bot {
            padding-bottom: 0.03rem;
        }

        .info_source,
        .info_comment,
        .info_zan {
            font-size: 0.1rem;
            font-family: PingFangSC-Medium, PingFang SC;
            font-weight: 500;
            color: #a6a6a6;
            line-height: 0.14rem;
        }

        .info_icon {
            width: 0.1rem;
            height: 0.11rem;
            margin-right: 0.04rem;
        }

        .info_comment {
            margin-left: auto;
        }

        .info_zan {
            margin-left: 0.24rem;
        }
    }

    .match_list_card {
        width: 100%;
        height: 0.8rem;
        border-bottom: 0.06rem solid #F5F7FA;
        padding: 0.08rem 0.1rem 0.08rem 0.15rem;
        color: #000000;

        .game_icon {
            width: 0.14rem;
            height: 0.14rem;
            margin-right: 0.09rem;
        }

        .label_icon {
            width: 0.22rem;
            height: 0.16rem;
            margin-left: 0.04rem;
        }

        .esports_icon {
            width: 0.16rem;
            height: 0.16rem;
            margin-left: 0.04rem;
        }

        .play_icon {
            width: 0.12rem;
            height: 0.12rem;
            margin-right: 0.06rem;
        }

        .card_side {
            width: calc((100% - 1.9rem) / 2);

            .team_logo {
                width: 0.18rem;
                height: 0.18rem;
            }

            .team_name {
                font-size: 0.12rem;
                font-weight: 500;
                color: #303133;
                margin-top: 0.03rem;
                width: 0.8rem;
                text-align: center;
            }
        }

        .card_center {
            width: 1.9rem;

            .card_source_num {
                min-width: 0.75rem;
                font-size: 0.2rem;
                font-weight: bold;
                color: #14191e;
            }

            .card_source_side {
                .yellow_card {
                    width: 0.12rem;
                    height: 0.16rem;
                    background: #fcc346;
                    border-radius: 0.01rem;
                    text-align: center;
                    line-height: 0.16rem;
                    font-size: 0.12rem;
                    color: #fff;
                    margin: 0 0.01rem;
                }

                .red_card {
                    width: 0.12rem;
                    height: 0.16rem;
                    background: #f34b4a;
                    border-radius: 0.01rem;
                    text-align: center;
                    line-height: 0.16rem;
                    font-size: 0.12rem;
                    color: #fff;
                    margin: 0 0.01rem;
                }

                .trend_icon {
                    width: 0.06rem;
                    height: 0.06rem;
                }

                .trophy_icon {
                    width: 0.16rem;
                    height: 0.16rem;
                }

                .gold_num {
                    font-size: 0.1rem;
                    font-weight: 500;
                    color: #14191e;
                    margin: 0 0.01rem;
                }
            }

            .score_text {
                font-size: 0.1rem;
                color: #737373;
            }
        }

        .attention_icon {
            width: 0.16rem;
            height: 0.15rem;
        }
    }

    .more {
        padding: .12rem .14rem;

        .text {
            font-size: .12rem;
            font-weight: 500;
            color: #BFC2CC;
            line-height: .17rem;

            img {
                width: .16rem;
                height: .16rem;
            }
        }

        .title {
            font-size: .14rem;
            font-weight: 500;
            color: #303133;
            line-height: .2rem;
        }
    }

    .user {
        .user_box_stype {
            display: block !important;
            overflow-x: 0 !important;
            width: 100% !important;
        }

        .user_box {
            width: auto;
            overflow-x: scroll;
            display: flex;
        }

        .user_list {
            display: flex;
            align-items: center;
            width: 7.5rem !important;
            padding: .18rem .16rem;

            .interest {
                width: .66rem;
                height: .24rem;
                background: #000000;
                border-radius: .12rem;
                font-size: .12rem;
                font-weight: 500;
                color: #fff;
                text-align: center;
                display: block;
                line-height: .24rem;
                margin-left: .2rem;
            }

            .user_left {
                margin-left: .1rem;

                // white-space:nowrap;
                .text {
                    font-size: .12rem;
                    font-weight: 500;
                    color: #BFC2CC;
                    line-height: .17rem;
                    width: 2rem;
                    word-wrap: break-word !important;
                }

                .title {

                    font-size: .14rem;
                    font-weight: 500;
                    color: #303133;
                    line-height: .20rem;
                }
            }

            img {
                width: .54rem;
                height: .54rem;
                border-radius: 50%;
            }
        }

        margin-top: .1rem;
        background: #fff;
    }
}

.search {
    padding: 0 .14rem;
    font-family: PingFangSC-Medium, PingFang SC;

    .match_tab {
        width: calc(100% - 0.44rem);

        :deep(.van-tab--active) {
            font-size: 0.21rem;
            font-weight: 500;
        }
    }

    .popular_conent {
        margin-top: .13rem;

        .popular_text {
            img {
                width: .1rem;
                height: .14rem;
            }

            .text {
                font-weight: 500;
                color: #303133;
                line-height: .20rem;
                margin-left: .04rem;
            }

            .index {
                line-height: .23rem;
            }

            margin-bottom: .2rem;
            align-items: flex-start;
        }
    }

    .popular {
        width: .71rem;
        height: .23rem;
        margin-top: .26rem;
    }

    .history_conent {
        margin-top: .18rem;

        .history_name {
            background: #F5F7FA;
            border-radius: 10px;
            padding: .06rem .21rem;
            font-size: .12rem;
            font-weight: 500;
            color: #303133;
            line-height: .17rem;
            margin-right: .1rem;
            margin-bottom: .1rem;
        }
    }

    .history {
        img {
            width: .15rem;
            height: .15rem;
        }

        align-items: center;
    }

}

:deep(.van-icon__image) {
    width: .12rem;
    height: .12rem;
}

:deep(.van-search__action) {
    font-size: .14rem;
    font-weight: 500;
    color: #909399;
    line-height: .20rem;
}

:deep(.van-search__field) {
    background-color: #EDEFF2;
    border-radius: .18rem;
}

:deep(.van-search__content) {
    background: #EDEFF2;
}
</style>