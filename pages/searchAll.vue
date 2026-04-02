<template>

    <div class="search_back">
        <van-sticky>
            <div class="flex-y-center grope">
                <div class="grope_back flex-center" @click="onCancel">
                    <img src="https://img.pandascore.live/static/pandascore_new_back.png" alt="" srcset="" />
                </div>
                <van-search v-model="keyword" shape="round" use-action-slot
                    left-icon="https://img.pandascore.live/default/170325339781852804.jpg" :placeholder="$t('奥运会')">
                </van-search>
                <div class="grope_name" @click.stop="onSearchClick">{{ $t('搜索') }}</div>
            </div>
        </van-sticky>


        <div class="search" v-if="!isKeyword">
            <div class="flex-x-between history" v-if="historyList.length > 0">
                <div>{{ $t('搜索历史') }}</div>
                <img @click="deleteHistoryList" src="https://img.pandascore.live/static/pandascore_new_detale.png" alt=""
                    srcset="" />
            </div>
            <div class="history_conent flex-wrap flex-y-center" v-if="historyList.length > 0">
                <div class="history_name" v-for="(item, index) in historyList" :key="index" @click="historyClick(item)">
                    {{ item }}</div>
            </div>
            <img class="popular"
                :src="lang == 'zh_CN' ? 'https://img.pandascore.live/static/pandascore_new.png' : 'https://img.pandascore.live/static/iconhot.png'"
                alt="" srcset="">
            <div class="popular_conent">
                <div class="flex popular_text" v-for="(item, index) in hotList" :key="index">
                    <!-- <div v-for="(items, indexs) in popularImgList" :key="indexs">
                        <img v-if="index == indexs" :src="items.img" alt="" srcset="">
                    </div> -->
                    <div class="popular_conent_name">{{ index + 1 }}</div>
                    <NuxtLink :to="`/news/${item.newsId}?nid=${item.nid}&newsType=${item.newsType}`">
                        <div class="text text_over">{{ item.title }}</div>
                    </NuxtLink>
                </div>
            </div>
        </div>
        <div class="search_conent" v-else>
            <van-loading type="spinner" class="loading flex-center" v-if="loading" />
            <div v-else>
                <van-tabs class="match_tab" shrink v-model:active="searchId" sticky title-active-color="#550CEC"
                    swipeable animated color="#550CEC" line-width="22" line-height="4" @change="handleChangeGame">
                    <van-tab :title="$t(item)" v-for="(item, index) in searchList" :key="index" :name="item"></van-tab>
                </van-tabs>
                <div class="find">{{ $t('找到') }}<span>‘{{ keyword
                }}’</span>，{{ $t('相关内容') }}<span>{{ courseList.length + usersList.length + matchLives.length
                        }}</span>个
                </div>
                <div class="flex-y-center search_all">
                    <div :class="searchAll === 0 ? 'all_active' : 'all'" @click="searchAllClick(0)">{{ $t('全部') }}</div>
                    <div :class="searchAll === 1 ? 'all_active' : 'all'" @click="searchAllClick(1)">{{ $t('直播中') }}
                    </div>
                </div>
                <!-- 比赛 -->
                <div class="course" v-if="courseList.length > 0 && (searchId == '综合' || searchId == '比赛')">
                    <div class="flex-x-between more" v-if="searchId == '综合'" @click="handleClick('比赛')">
                        <div class="title">{{ $t('相关比赛') }}</div>
                        <div class="flex-y-center text">{{ $t('查看更多') }}<img
                                src="https://img.pandascore.live/default/170298094946573834.jpg" alt="" srcset=""></div>
                    </div>
                    <div :class="searchId == '比赛' ? 'match match_ative' : 'match flex-row'"
                        v-if="courseList.length > 0">
                        <div class="match_card flex-col" v-for="(item, index) in courseList" :key="index"
                            @click.stop="handleDetail(item)">
                            <div class="flex-x-between flex-y-center mb10">
                                <div class="match_name flex-row">
                                    <div class="text_over" style="width:0.9rem;margin-right:0.05rem">{{ item.gameId >
                                        200 ?
                                        item.leagueName : item.seriesName }}</div>
                                    <div v-if="item.bo > 0">BO{{ item.bo }}</div>
                                </div>
                                <img class="match_icon"
                                    src="https://img.pandascore.live/static/rNYWtFtGayR-CmaI3gEbq_36_27.png" alt="">
                            </div>
                            <div class="flex-y-center flex-x-between team">
                                <div class="flex-col flex-center">
                                    <van-image :src="item.homeLogo" class="team_icon" />
                                    <div class="team_name text_over">{{ item.homeName }}</div>
                                </div>
                                <div class="flex-col flex-center" style="width:0.7rem">
                                    <div class="f16" style="font-family: 'DIN-Bold'">{{ item.homeScore }} - {{
                                        item.awayScore }}</div>
                                    <div class="f10" style="color:#999;text-align:center" v-if="item.round">{{ $t('第')
                                    }}{{
                                            item.round }}{{
                                            $t('局')
                                        }}
                                        {{ formatTime(item.gameTime) }}</div>
                                    <!-- <div class="f10 flex-center" style="color:#999" v-else>进行中</div> -->
                                    <div class="f10 flex-center" style="color:#999" v-if="item.status === 1">{{
                                        $t('未開始') }}
                                    </div>
                                    <div class="f10 flex-center" style="color:#999" v-if="item.status === 2">{{
                                        $t('进行中') }}
                                    </div>
                                    <div class="f10 flex-center" style="color:#999" v-if="item.status === 3">{{
                                        $t('已结束') }}
                                    </div>

                                </div>
                                <div class="flex-col flex-center">
                                    <van-image :src="item.awayLogo" class="team_icon" />
                                    <div class="team_name text_over">{{ item.awayName }}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
                <!-- 主播 -->
                <div class="user" v-if="usersList.length > 0 && (searchId == '综合' || searchId == '主播')">
                    <div class="flex-x-between more" v-if="searchId == '综合'" @click="handleClick('主播')">
                        <div class="title">{{ $t('相关主播') }}</div>
                        <div class="flex-y-center text">{{ $t('查看更多') }}<img
                                src="https://img.pandascore.live/default/170298094946573834.jpg" alt="" srcset=""></div>
                    </div>
                    <div :class="searchId == '主播' ? 'user_box_stype' : 'user_box flex-row'">
                        <div class="user_list " v-for="(item, index) in usersList" :key="index"
                            @click.stop="handleDetail(item)">
                            <img class="user_avatar" :src="item.userAvatar" alt="" srcset="">
                            <div class="live_broadcast flex-center" v-if="item.roomStatus === 2">
                                <img class="live_broadcast_img"
                                    src="https://img.pandascore.live/static/pandascore_ing_new.gif" alt="" srcset="" />
                                {{ $t('直播中') }}
                            </div>
                            <div class="user_left">
                                <div class="title">{{ item.userName }}</div>
                                <div class="id_fase flex-center">ID{{ item.anchorId }}<p></p>{{ item.followerCount
                                }}{{ $t('粉丝') }}
                                </div>
                                <div class="text">{{ item.brief }}</div>
                            </div>
                            <div :class="item.isAttention ? 'interest_isAttention' : 'interest'"
                                @click.stop="followUser(item.isAttention, item.anchorId)">{{
                                    item.isAttention ? $t('已关注') : $t('关注') }}</div>
                        </div>
                    </div>
                </div>
                <!-- 直播 -->
                <div class="user" v-if="matchLives.length > 0 && (searchId == '综合' || searchId == '直播')">
                    <div class="flex-x-between more" v-if="searchId == '综合'" @click="handleClick('直播')">
                        <div class="title">{{ $t('相关直播') }}</div>
                        <div class="flex-y-center text">{{ $t('查看更多') }}<img
                                src="https://img.pandascore.live/default/170298094946573834.jpg" alt="" srcset=""></div>
                    </div>
                    <div class="flex-x-between anchor_list" :class="searchId == '直播' ? 'anchor_list_active' : ''">
                        <div class="anchor_card flex-col" v-for="(item, index) in matchLives" :key="index"
                            @click="handleDetail(item)">
                            <div class="anchor_card_cover">
                                <img class="anchor_card_cover_img" :src="item.liveImage" alt="">
                                <div class="anchor_card_cover_hot" v-show="item.popularity">
                                    <img src="https://img.pandascore.live/default/170297353439516301.jpg" alt="">

                                    {{ item.popularity }}
                                </div>
                                <div class="anchor_card_name">
                                    <span class="text_over">{{ item.anchorName ? item.anchorName : item.leagueName ?
                                        item.leagueName : item.seriesName }}</span>
                                </div>

                            </div>
                            <div class="anchor_card_vs">
                                <div class="text-over" v-if="item.homeName || item.awayName">
                                    <!-- {{ item.leagueName }} -->
                                    {{ item.homeName }}
                                    vs
                                    {{ item.awayName }}
                                </div>
                                <div class="text-over" v-else>{{ item.leagueName }} {{ item.anchorTitle }}</div>
                            </div>
                            <div class="flex-x-between anchor_card_text">
                                <img class="anchor_card_text_icon" :src="handleGameIdList(item.gameId)?.logo" alt="">
                                <img class="native_img" v-if="item.anchor"
                                    src="https://img.pandascore.live/default/170367367102695527.jpg" alt="" srcset="">
                                <img class="native_img" v-else
                                    :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/170289644429111560.jpg' : 'https://img.pandascore.live/static/origin_live.png'"
                                    alt="" srcset="">
                            </div>
                        </div>
                    </div>
                </div>
                <div class="search_no"
                    v-if="searchId == '综合' && courseList.length == 0 && usersList.length == 0 && matchLives.length == 0">
                    <img src="https://img.pandascore.live/static/default_page.png" />
                    {{ $t('没有数据噢~') }}
                </div>
                <div class="search_no" v-if="searchId == '比赛' && courseList.length == 0">
                    <img src="https://img.pandascore.live/static/default_page.png" />
                    {{ $t('没有数据噢~') }}
                </div>
                <div class="search_no" v-if="searchId == '主播' && usersList.length == 0">
                    <img src="https://img.pandascore.live/static/default_page.png" />
                    {{ $t('没有数据噢~') }}
                </div>
                <div class="search_no" v-if="searchId == '直播' && matchLives.length == 0">
                    <img src="https://img.pandascore.live/static/default_page.png" />
                    {{ $t('没有数据噢~') }}
                </div>
                <!-- 资讯 -->
                <!-- <div class="information" v-if="searchId == '综合' || searchId == '资讯'">
              <div class="flex-x-between more" v-if="searchId == '综合'" @click="handleClick('资讯')">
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
                                  {{item.likeCount}}
                              </div>
                          </div>
                      </div>
                  </NuxtLink>
              </template>
</div> -->
            </div>

        </div>

    </div>

</template>

<script lang="ts" setup>
const { t } = useI18n();
const keyword = ref('')
const searchId = ref('综合')
const searchList = ref(['综合', '比赛', '主播', '直播'])
const hotList = ref([]) as any
const courseList = ref([])
const matchLives = ref([])
const usersList = ref([])
const newsList = ref([])
const gameId = ref()
const dayjs = useDayjs();
const historyList = ref([]) as any
const lang = useCookie("lang")
const searchAll = ref(0)
// const grade1 = ref(0)
const isKeyword = ref(false);
const router = useRouter()
const loading = ref(false);
const token = useCookie("token");


const popularImgList = ref([
    {
        img: 'https://img.pandascore.live/static/pandascore_new_01.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_02.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_03.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_04.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_05.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_06.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_07.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_08.png'
    }, {
        img: 'https://img.pandascore.live/static/pandascore_new_09.png'
    }
    , {
        img: 'https://img.pandascore.live/static/pandascore_new_10.png'
    }
])
const followUser = async (isAttention: any, anchorId: any) => {
    if (!token.value) navigateTo('/login')
    const { result, status } = await useRequest.get("/java/user/followUser", {
        userId: anchorId,
        isFollow: !isAttention,
    });
    if (status === "success") {
        showToast(t("设置成功"));
        onSearch();
    }
}
const searchAllClick = (type: any) => {
    searchAll.value = type
    onSearch();

}
const handleClick = (type: any) => {
    searchId.value = type;
    // grade1.value = type === '比赛' ? 1 : type === '直播' ? 3 : type === '主播' ? 2 : 0
    // onSearch();
    // console.log(searchId.value)
}
// 切换
const handleChangeGame = (e: any) => {
    // grade1.value = e === '比赛' ? 1 : e === '直播' ? 3 : e === '主播' ? 2 : 0
    // onSearch();
};
// 热门资讯
const handleHot = async () => {
    const { result, status } = await useRequest.get("/java/news/getHotNews", {});
    if (status === "success") {
        hotList.value = result.news;
    }
};
// 第一次搜索添加加载按钮
const onSearchClick = () => {
    loading.value = true;
    onSearch();
}
// 搜索
const onSearch = async () => {
    keyword.value = keyword.value ? keyword.value : '奥运会';
    isKeyword.value = true;
    historyList.value.push(keyword.value)
    historyList.value = [...new Set(historyList.value)]
    localStorage.setItem("historyList", JSON.stringify(historyList.value));
    const { result, status } = await useRequest.get("/java/v4/search/gameMatchLive", {
        keyword: keyword.value,
        grade2: searchAll.value,
        grade1: 0,
    });
    if (status === "success") {
        usersList.value = result.anchorList
        courseList.value = result.matchList
        matchLives.value = result.matchLives
        loading.value = false;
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
    loading.value = true;
    keyword.value = item;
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
    // router.push(`/detail/${e.matchId}?game_id=${e.gameId}`);
    // if (!e.matchId && e.live !== 2) {
    //     showToast(t("暂无直播~"));
    //     return
    // }
    if (e.roomStatus === 2) {
        e.anchor = true;
        e.anchorLiveId = e.liveId;
    }
    if (e.roomId) {
        router.push(
            `/live/${e.roomId}`
        );
        return
    }
    if (e.live === 2) {
        router.push(`/customLive/${e.liveId}`);
    } else if (e.anchor && e.anchor == true) {
        router.push(
            `/detail/${e.matchId}?game_id=${e.gameId}&liveId=${e.anchorLiveId}&liveType=2`
        );
    } else {
        // 视频直播
        router.push(
            `/detail/${e.matchId}?game_id=${e.gameId}&liveType=1`
        );
    }
};
handleHot();
onMounted(() => {
    if (localStorage.getItem("historyList")) {
        historyList.value = [...new Set(JSON.parse(localStorage.getItem("historyList")))]
    }
})

</script>

<style lang="less" scoped>
.search_no {
    font-weight: 400;
    font-size: .12rem;
    color: #8D8D8D;
    line-height: .17rem;
    text-align: center;
    font-style: normal;

    img {
        width: 1.32rem;
        height: 1.07rem;
        text-align: center;
        margin: 1.34rem auto .16rem;

    }
}

.match_ative {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    margin-top: .16rem;

    .match_card:nth-child(2n) {
        margin-right: 0;

    }

    .match_card {
        width: 1.71rem;
        margin-bottom: 0.08rem;
    }
}

.match {
    width: auto;
    overflow-x: scroll;
    padding: 0 0.12rem;
    // margin-bottom: 0.1rem;
    // margin-top: 0.1rem;

    .match_card {
        height: 0.94rem;
        background: #FFFFFF;
        box-shadow: 0 .02rem .02rem 0 rgba(0, 0, 0, 0.08), inset 0 .03rem .02rem 0 #FFFFFF;
        border-radius: 0.04rem;
        margin-right: 0.06rem;
        padding: 0.06rem 0.1rem 0.08rem 0.06rem;

        .match_name {
            font-size: 0.1rem;
            font-weight: 500;
            color: #000000;
        }

        .match_icon {
            width: 0.12rem;
            height: 0.09rem;
        }

        .team {
            .team_icon {
                width: 0.3rem;
                height: 0.3rem;
            }

            .team_name {
                width: 0.4rem;
                font-size: 0.12rem;
                font-weight: bold;
                text-align: center;
                margin-top: .08rem;
            }
        }
    }
}

.anchor_list_active {
    margin-top: .16rem;
}

.anchor_list {
    width: 100%;
    padding: 0 0.05rem;
    flex-flow: wrap;

    .anchor_card {
        width: 1.8rem;
        margin-bottom: 0.12rem;
        overflow: hidden;
        position: relative;
        background: #F8F8F8;
        box-shadow: 0 .02rem .02rem 0 rgba(0, 0, 0, 0.08);
        border-radius: .04rem;

        .anchor_glod_con {
            display: flex;
            flex-direction: column;
            justify-content: center;
            height: 100%;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
        }

        .llk {
            display: block;
            width: 100%;
            height: 100%;
            position: absolute;
            z-index: 1;
            top: 0;
            left: 0;
            background: rgba(0, 0, 0, 0.3);
        }

        .anchor_glod {
            width: 0.96rem;
            height: 0.32rem;
            background: #ffffff;
            border-radius: 0.16rem;
            font-size: 0.12rem;
            font-weight: 400;
            color: #000;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1;
            margin: 0 auto;
            margin-top: 0.12rem;
        }

        .anchor_card_cover_text {
            width: 100%;
            padding: 0 0.12rem;
            position: relative;
            z-index: 1;
            font-size: 0.12rem;
            font-family: PingFangSC-Medium, PingFang SC;
            font-weight: 500;
            color: #ffffff;
            line-height: 0.17rem;
            display: flex;
            justify-content: center;
            align-items: center;
            // padding-top: 0.2rem;

            img {
                width: 0.12rem;
                height: 0.18rem;
                vertical-align: middle;
            }

            span {
                padding-left: 0.04rem;
            }

            .anchor_card_cover_num {
                position: relative;
                width: 0.38rem;
                height: 0.16rem;
                margin-left: 0.04rem;
                font-size: 0.12rem;
                font-family: DINAlternate-Bold, DINAlternate;
                font-weight: bold;
                color: #ffffff;
                line-height: 0.14rem;
                padding-left: 0.16rem;

                .anchor_card_cover_num_icon {
                    position: absolute;
                    height: 0.16rem;
                    z-index: -1;
                    top: 0;
                    left: 0;
                }
            }
        }

        .anchor_card_cover {
            width: 100%;
            height: 1.01rem;
            position: relative;
            // border-radius: 0.06rem;
            overflow: hidden;

            .anchor_card_name {
                span {
                    width: 1.4rem;
                }

                position: absolute;
                left: 0;
                bottom: 0;
                width: 100%;
                padding-left: 0.06rem;
                background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.75) 100%);
                line-height: 0.22rem;
                font-size: 0.12rem;
                color: #fff;
            }

            .anchor_card_cover_img {
                width: 100%;
                height: 100%;
                position: absolute;
                z-index: 0;
                top: 0;
                left: 0;
                object-fit: cover;
                background: rgba(0, 0, 0, 0.3);
            }

            .anchor_card_cover_hot {
                position: absolute;
                right: 0.06rem;
                bottom: 0.03rem;
                padding-left: 0.09rem;
                // padding-right: 0.05rem;
                // background: rgba(0, 0, 0, 0.55);
                color: #fff;
                font-size: 0.12rem;
                // border-radius: 0.07rem;
                z-index: 99;

                img {
                    position: absolute;
                    left: -0.08rem;
                    bottom: 0.03rem;
                    width: 0.14rem;
                    height: 0.14rem;
                    margin-right: 0.02rem;
                }
            }
        }

        .anchor_card_vs {
            padding: 0 0.08rem 0 .1rem;
            margin-top: 0.07rem;
            margin-bottom: 0.04rem;

            .text-over {
                color: rgba(0, 0, 0, 0.9);
                font-size: 0.14rem;
                text-overflow: ellipsis;
                white-space: nowrap;
                overflow: hidden;
            }
        }

        .anchor_card_text {
            // width: 100%;
            // background: #f2f2f2;
            // padding: 0 0.06rem;
            // font-size: 0.12rem;
            // font-family: PingFangSC-Medium, PingFang SC;
            font-weight: 500;
            color: #303133;
            position: absolute;
            left: .06rem;
            top: .06rem;
            right: .06rem;
            align-items: center;

            img {
                display: block;
            }

            .anchor_card_text_icon {
                width: 0.16rem;
                height: 0.16rem;
                margin-right: 0.04rem;
                flex-shrink: 0;
            }

            .native_img {
                height: .14rem;
                width: .43rem;
            }

            .text-over {
                text-overflow: ellipsis;
                white-space: nowrap;
                overflow: hidden;
                color: rgba(0, 0, 0, 0.45);
            }
        }
    }
}

:deep(.van-tab--shrink) {
    margin-right: .20rem;
}

:deep(.van-tab--active) {
    font-weight: 600;
    font-size: 14px;
    color: #550CEC;
    line-height: 20px;
}

:deep(.van-tabs__wrap) {
    border-bottom: .01rem solid #E1E4E8;

}

:deep(.van-tabs__nav) {
    background: #F2F3F7;
}

.grope {
    background: #F2F3F7;

    .grope_name {
        width: .49rem;
        height: .27rem;
        background: #550CEC;
        border-radius: .14rem;
        font-size: .12rem;
        color: #FFFFFF;
        line-height: .27rem;
        text-align: center;
        font-style: normal;
        position: absolute;
        right: .16rem;
    }

    // padding: 0 .12rem;

    .grope_back {
        margin-left: .12rem;
        width: .35rem;
        height: .35rem;
        background: #FFFFFF;
        border-radius: .18rem;

        img {
            width: .09rem;
            height: .13rem;
        }
    }
}

.search_back {
    background: #F2F3F7;
    width: 100%;
    height: 100vh;
}

.search_conent {
    .search_all {
        margin-left: .12rem;

        .all_active {
            width: .58rem;
            height: .24rem;
            background: #550CEC;
            border-radius: .17rem;
            font-weight: 600;
            font-size: .12rem;
            color: #FFFFFF;
            line-height: .24rem;
            text-align: center;
            font-style: normal;
            margin-right: .12rem;
        }

        .all {
            margin-right: .12rem;
            width: .58rem;
            height: .24rem;
            background: rgba(85, 12, 236, 0.05);
            border: .01rem solid #550CEC;
            border-radius: .17rem;
            font-weight: 400;
            font-size: .12rem;
            color: #550CEC;
            line-height: .24rem;
            line-height: .24rem;
            text-align: center;
            font-style: normal;
        }
    }

    .find {
        font-weight: 400;
        font-size: .12rem;
        color: #000000;
        line-height: .17rem;
        text-align: left;
        margin: .16rem 0 .14rem .12rem;

        span {
            color: #550CEC;
        }
    }

    background: #F2F3F7;

    .information {
        background: #fff;
    }

    .course {
        // background: #fff;
        // margin-top: .1rem;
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
            font-weight: 400;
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
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            padding: 0 .12rem;
            margin-top: .16rem;

            .user_list:nth-child(2n) {
                margin-right: 0;

            }

            .user_list {
                width: 1.71rem;
                margin-bottom: .08rem;
            }
        }

        .user_box {
            width: auto;
            overflow-x: scroll;
            padding: 0 .12rem;
        }

        .user_list {
            // display: flex;
            // align-items: center;
            // width: 7.5rem !important;
            // padding: .18rem .16rem;
            // width: 1.48rem !important;
            height: 1.91rem;
            background: #FFFFFF;
            border-radius: .04rem;
            text-align: center;
            padding: .1rem .16rem .14rem .12rem;
            margin-right: .08rem;
            position: relative;

            .live_broadcast {
                .live_broadcast_img {
                    width: .08rem;
                    height: .08rem;
                    margin-right: .02rem;
                }

                width: .54rem;
                height: .16rem;
                background: #550CEC;
                border-radius: .10rem;
                font-weight: 600;
                font-size: .10rem;
                color: #FFFFFF;
                line-height: .16rem;
                text-align: center;
                position: absolute;
                top: .5rem;
                left: 50%;
                transform: translateX(-50%);
            }

            .interest_isAttention {
                width: .58rem;
                height: .24rem;
                border-radius: .12rem;
                border: 1px solid #D8D8D8;
                font-weight: 400;
                font-size: .12rem;
                color: #000000;
                line-height: .24rem;
                text-align: center;
                position: absolute;
                bottom: .14rem;
                left: 50%;
                transform: translateX(-50%);
            }

            .interest {
                width: .58rem;
                height: .24rem;
                background: #000000;
                border-radius: .12rem;
                font-size: .12rem;
                color: #fff;
                line-height: .24rem;
                font-weight: 600;
                text-align: center;
                position: absolute;
                bottom: .14rem;
                left: 50%;
                transform: translateX(-50%);
            }

            .user_left {
                .id_fase {
                    p {
                        width: .01rem;
                        height: .10rem;
                        background: #AEAEAE;
                        border-radius: .01rem;
                        margin: 0 .06rem;
                    }

                    margin-top: .02rem;
                    font-weight: 400;
                    font-size: .12rem;
                    color: #000000;
                    line-height: .17rem;
                    text-align: center;
                }

                // margin-left: .1rem;

                // white-space:nowrap;
                .text {
                    font-size: .12rem;
                    font-weight: 400;
                    color: #949494;
                    line-height: .17rem;
                    margin-top: .04rem;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    width: 1.20rem;
                }

                .title {
                    font-weight: 600;
                    color: #000000;
                    font-size: .12rem;
                    line-height: .17rem;
                    margin-top: .06rem
                }
            }

            .user_avatar {
                width: .56rem;
                height: .56rem;
                margin: auto;
                border-radius: 50%;
            }
        }

        // margin-top: .1rem;
        // background: #fff;
    }
}

.search {
    // padding: 0 .12rem;

    .match_tab {
        width: calc(100% - 0.44rem);

        :deep(.van-tab--active) {
            font-size: 0.21rem;
            font-weight: 500;
        }
    }



    .popular_conent {
        .popular_conent_name {
            font-size: .18rem;
            font-weight: bold;
            color: #C1C4CE;
        }

        .popular_text:nth-child(1) {
            .popular_conent_name {
                color: #FF0054 !important;
            }
        }

        .popular_text:nth-child(2) {
            .popular_conent_name {
                color: #FFAE06 !important;
            }
        }

        .popular_text:nth-child(3) {
            .popular_conent_name {
                color: #550CEC !important;
            }
        }


        margin-top: .16rem;

        .popular_text:nth-child(10) {
            padding: 0 .06rem;

            img {
                width: .22rem;
                height: .22rem;
            }
        }

        .popular_text {
            padding: 0 .12rem;

            img {
                width: .11rem;
                height: .22rem;
            }

            .text {
                font-family: PingFangSC, PingFang SC;
                margin-left: .06rem;
                color: #303133;
                line-height: .20rem;
                text-align: left;
                font-style: normal;
                font-weight: 400;
                font-size: .14rem;
            }

            // .index {
            //     line-height: .23rem;
            // }

            margin-bottom: .17rem;
            align-items: center;
        }
    }

    .popular {
        width: .68rem;
        height: .19rem;
        margin: 0 .13rem;
        margin-top: .25rem;
    }

    .history_conent {
        margin-top: .18rem;

        .history_name {
            background: #F5F7FA;
            border-radius: .15rem;
            padding: .07rem .16rem;
            font-size: .12rem;
            font-weight: 500;
            color: #000000;
            line-height: .17rem;
            margin-left: .12rem;
            // margin-bottom: .1rem;
        }
    }

    .history {
        margin-top: .2rem;
        padding: 0 .12rem;
        font-weight: 600;
        font-size: .16rem;
        color: #000000;
        line-height: .22rem;

        img {
            width: .16rem;
            height: .16rem;
        }

        align-items: center;
    }

}

:deep(.van-icon__image) {
    width: .18rem;
    height: .18rem;
}

:deep(.van-search__action) {
    font-size: .14rem;
    font-weight: 500;
    color: #909399;
    line-height: .20rem;
}

:deep(.van-search__field) {
    // background-color: #EDEFF2;
    border-radius: .18rem;
}

:deep(.van-search) {
    background: #F2F3F7;
    padding: .1rem;
    flex: 1;
}
</style>