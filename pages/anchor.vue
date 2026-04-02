<template>
  <div class="anchor flex-col">
    <van-sticky>
      <div class="flex flex-row flex-y-center top_row">
        <img class="bf_logo"
          v-if="config.public.NUXT_CHANNEL == 'ty121'"
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/config/h5BannerIcon.png' : 'https://img.pandascore.live/config/h5BannerIconEn.png'"
          alt="">
          <img class="bf_logo"
          v-else-if="config.public.NUXT_CHANNEL == 'ty122'"
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/static/logo1.png' : 'https://img.pandascore.live/static/logo1.png'"
          alt="">
        <img v-else class="bf_logo"
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/config/h5BannerIcon.png' : 'https://img.pandascore.live/config/h5BannerIconEn.png'"
          alt="">
        <div class="search_box flex-1">
          <div class="search_click" @click="handleSearch"></div>
          <van-search background="#F5F6F8" left-icon="https://img.pandascore.live/default/170325339781852804.jpg" disabled
            shape="round" :placeholder="$t('奥运会')" />
        </div>
        <img class="action_icon" @click="handleJump('/user/newAnchorCenter')"
          src="https://img.pandascore.live/static/vwJ3liBHJmWjXXJWZWHu8_108_108.png" alt="">
        <img class="action_icon" @click="handleJump('/user/quest')"
          src="https://img.pandascore.live/static/Fro9sacGxZsRdc3T86nxr_108_108.png" alt="">
      </div>
      <van-tabs class="my_tabs" v-model:active="currentTab" sticky color="#000" @click-tab="onClickTab" line-width="16"
        line-height="4">
        <van-tab v-for="(item, index) in tabsList" :title="lang == 'zh_CN' ? item.tabName : item.foreignName"
          :key="index"></van-tab>
      </van-tabs>
    </van-sticky>
    <div class="swipe_con" v-if="currentTab === 1">
      <van-swipe class="notice-swipe" :autoplay="3000">
        <van-swipe-item v-for="(item, index) in listBanner" :key="index">
          <a :href="item.jumpUrl">
            <img :src="item.imageUrl" alt="">
          </a>
        </van-swipe-item>
      </van-swipe>
    </div>
    <van-loading type="spinner" class="van_loading flex-center" v-if="loading" />
    <div v-else>
      <!-- 关注tab -->
      <div class="follow_tab" v-if="currentTab === 0 && matchList.length > 0">{{ $t('比赛') }}</div>
      <div class="match flex-row" v-if="matchList.length > 0">
        <div class="match_card flex-col" v-for="(item, index) in matchList" :key="index"
          @click.stop="handleDetail(item)">
          <div class="flex-x-between flex-y-center mb10">
            <div class="match_name flex-row">
              <div class="text_over" style="width:0.9rem;margin-right:0.05rem">{{ item.gameId > 200 ?
                item.leagueName : item.seriesName }}</div>
              <div v-if="item.bo > 0">BO{{ item.bo }}</div>
            </div>
            <!-- <img class="match_icon" src="https://img.pandascore.live/static/rNYWtFtGayR-CmaI3gEbq_36_27.png" alt=""> -->
            <div class="match_hot" v-if="item.status != 1">
                <!-- v-if="item.leagueLevel != 1" -->
                <img class="match_hot_img" src="https://img.pandascore.live/static/icon_hot_num.png" alt="" />
                <!-- <img v-if="item.leagueLevel == 1" class="match_hot_img" src="https://img.pandascore.live/static/icon-hot.png" alt=""> -->
                <!-- <img v-if="item.leagueLevel != 1" class="match_hot_img" src="https://img.pandascore.live/static/icon_hot_num2.png" alt=""> -->
                <span class="match_hot_num">{{ item.onlineNum || 0 }}</span>
            </div>
            <img v-else class="match_icon" src="https://img.pandascore.live/static/rNYWtFtGayR-CmaI3gEbq_36_27.png" alt="">
          </div>
          <div class="flex-y-center flex-x-between team">
            <div class="flex-col flex-center">
              <img :src="item.homeLogo" class="team_icon" alt="">
              <div class="team_name text_over">{{ item.homeName }}</div>
            </div>
            <div class="flex-col flex-center" style="width:0.7rem;text-align: center;">

              <div class="f16" style="font-family: 'DIN-Bold'" v-if="item.status === 2">{{ item.homeScore }} -
                {{ item.awayScore }}
                <div class="f10" style="color:#999;text-align:center" v-if="item.round">{{ $t('第') }}{{
                  item.round }}{{ $t('局') }}
                  {{ formatTime(item.gameTime) }}
                </div>

                <div class="f10 flex-center" style="color:#999" v-else>{{ item.status === 1 ? $t('未开始') :
                  $t('进行中')
                }}</div>
              </div>
              <div :class="item.isAttention === false ? 'team_button' : 'team_sebutton'" v-else
                @click.stop="handleAttention(item)">
                <img
                  :src="item.isAttention === false ? 'https://img.pandascore.live/static/9Evl0PRrKwJqvshfTybDn_48_45.png' : 'https://img.pandascore.live/static/uff_zg8pSWdZm3OcfkGrt_48_45.png'" />
                <!-- {{ item.isAttention === false ? $t('关注') : $t('已关注') }} -->

              </div>
            </div>
            <div class="flex-col flex-center">
              <img :src="item.awayLogo" class="team_icon" alt="">
              <div class="team_name text_over">{{ item.awayName }}</div>
            </div>
          </div>
        </div>
      </div>
      <!-- 关注tab -->
      <div class="follow_tab" v-if="currentTab === 0 && usersList.length > 0">{{ $t('主播') }}</div>
      <!-- 主播列表 -->
      <div class="user_box flex-row" v-if="currentTab === 0">
        <div class="user_list " v-for="(item, index) in usersList" :key="index" @click.stop="handleDetail(item)">
          <img class="user_avatar" :src="item.userAvatar" alt="" srcset="">
          <div class="live_broadcast flex-center" v-if="item.roomStatus === 2">
            <img class="live_broadcast_img" src="https://img.pandascore.live/static/pandascore_ing_new.gif" alt=""
              srcset="" />
            {{ $t('直播中') }}
          </div>
          <div class="user_left">
            <div class="title">{{ item.userName }}</div>
            <div class="id_fase flex-center">ID{{ item.anchorId }}<p></p>{{ item.followerCount }}{{ $t('粉丝') }}</div>
            <div class="text">{{ item.brief }}</div>
          </div>
          <div :class="item.isAttention ? 'interest_isAttention' : 'interest'"
            @click.stop="followUser(item.isAttention, item.anchorId)">{{
              item.isAttention ? $t('已关注') : $t('关注') }}</div>
        </div>
      </div>
      <!-- 热门 -->
      <NuxtLink class="new flex-x-between" v-if="recommendList.length > 0"
        :to="`/broadcasterList/${tabsList[currentTab].id}`">
        <img
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/170288985846497851.jpg' : 'https://img.pandascore.live/static/hot_match.png'"
          alt="" srcset="">
        <div class="moent flex-y-center">
          {{ $t('更多') }}
          <img src="https://img.pandascore.live/default/170298094946573834.jpg" alt="" srcset="">
        </div>
      </NuxtLink>
      <div class="flex-x-between anchor_list" v-if="recommendList.length > 0">
        <div class="anchor_card flex-col" v-for="(item, index) in recommendList" :key="index"
          @click="handleDetail(item)">
          <!-- <div class="anchor_glod_con" v-if="item.hasPay == false && item.gold != 0">
					<span class="llk"></span>
					<div class="flex-y-center anchor_card_cover_text">
						<img src="../assets/img/suo.png" alt="">
						<span>{{ item.anchorName }}正在直播...</span>
					</div>
					<div class="anchor_glod">{{ item.gold }}金币解锁</div>
				</div> -->

          <div class="anchor_card_cover">
            <img class="anchor_card_cover_img" :src="item.liveImage" alt="">
            <!-- <div class="anchor_card_cover_hot" v-show="item.popularity">
              <img src="https://img.pandascore.live/default/170297353439516301.jpg" alt="">

              {{ item.popularity }}
            </div> -->
            <div class="anchor_card_name flex">
              <span class="text_over" v-if="lang == 'zh_CN'">{{ item.isReservation ?
                dayjs.unix(item.reservationTime).format('YYYY/MM/DD HH: mm') : item.anchorName ? item.anchorName :
                  item.leagueName }}</span>
              <span class="text_over" v-else>{{ item.isReservation ?
                dayjs.unix(item.reservationTime).format('DD/MM/YYYY HH: mm') : item.anchorName ? item.anchorName :
                  item.leagueName }}</span>
              <div class="anchor_card_hot">
                <img v-if="item.leagueLevel == 1" src="https://img.pandascore.live/static/icon-hot2.png" alt="">
                <img v-if="item.leagueLevel != 1" src="https://img.pandascore.live/static/icon_hot_num2.png" alt="">
                <span>{{item.onlineNum || 0 }}</span>
              </div>
            </div>

          </div>
          <div class="anchor_card_vs flex-y-center">
            <img class="anchor_card_vs_img" v-if="item.viewStyle == 2" src="https://img.pandascore.live/static/vip5.png" />
            <!-- <img class="anchor_card_vs_img" src="https://img.pandascore.live/static/SVIP5.png" /> -->
            <div class="text-over" v-if="item.homeName || item.awayName">
              {{ item.homeName }}
              vs
              {{ item.awayName }}
            </div>
            <div class="text-over" v-else>{{ item.leagueName }} {{ item.anchorTitle }}</div>
          </div>
          <div class="flex-x-between anchor_card_text">
            <img v-if="item.gameId" class="anchor_card_text_icon" :src="handleGameIdList(item.gameId)?.logo" alt="">
            <div v-else></div>
            <div v-if="item.isReservation" class="hint">{{ $t('预告') }}</div>
            <div v-else>
              <img class="native_img" v-if="item.anchor" src="https://img.pandascore.live/default/170367367102695527.jpg"
                alt="" srcset="">
              <img class="native_img" v-else
                :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/170289644429111560.jpg' : 'https://img.pandascore.live/static/origin_live.png'"
                alt="" srcset="">
            </div>

          </div>
        </div>
      </div>
      <!-- 关注tab -->
      <div class="follow_tab" v-if="currentTab === 0 && list.length > 0">{{ $t('直播') }}</div>
      <!-- 最新 -->
      <NuxtLink class="new flex-x-between" v-if="list.length > 0 && currentTab !== 0"
        :to="`/broadcasterList/${tabsList[currentTab].id}`">
        <img
          :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/170269678736471646.jpg' : 'https://img.pandascore.live/static/zb_news.png'"
          alt="" srcset="">
        <div class="moent flex-y-center">
          {{ $t('更多') }}
          <img src="https://img.pandascore.live/default/170298094946573834.jpg" alt="" srcset="">
        </div>
      </NuxtLink>
      <div class="flex-x-between anchor_list" v-if="list.length > 0">
        <div class="anchor_card flex-col" v-for="(item, index) in list" :key="index" @click="handleDetail(item)">
          <!-- <div class="anchor_glod_con" v-if="item.hasPay == false && item.gold != 0">
					<span class="llk"></span>
					<div class="flex-y-center anchor_card_cover_text">
						<img src="../assets/img/suo.png" alt="">
						<span>{{ item.anchorName }}{{ $t('正在直播') }}...</span>
					</div>
					<div class="anchor_glod">{{ item.gold }}{{ $t('金币解锁') }}</div>
				</div> -->

          <div class="anchor_card_cover">
            <img class="anchor_card_cover_img" :src="item.liveImage" alt="">
            <!-- <div class="anchor_card_cover_hot" v-show="item.popularity">
              <img src="https://img.pandascore.live/default/170297353439516301.jpg" alt="">

              {{ item.popularity }}
            </div> -->
            <div class="anchor_card_name flex">
              <span class="text_over" v-if="lang == 'zh_CN'">{{ item.isReservation ?
                dayjs.unix(item.reservationTime).format('YYYY/MM/DD HH: mm') : item.anchorName
                  ? item.anchorName : item.leagueName }}</span>
              <span class="text_over" v-else>{{ item.isReservation ?
                dayjs.unix(item.reservationTime).format('DD/MM/YYYY HH: mm') : item.anchorName
                  ? item.anchorName : item.leagueName }}</span>
              <div class="anchor_card_hot">
                <!-- <img src="https://img.pandascore.live/static/icon-hot2.png" alt=""> -->
                <img v-if="item.leagueLevel == 1" src="https://img.pandascore.live/static/icon-hot2.png" alt="">
                <img v-if="item.leagueLevel != 1" src="https://img.pandascore.live/static/icon_hot_num2.png" alt="">
                <span>{{item.onlineNum || 0 }}</span>
              </div>
            </div>

          </div>
          <div class="anchor_card_vs flex-y-center">
            <img class="anchor_card_vs_img" v-if="item.viewStyle == 2" src="https://img.pandascore.live/static/vip5.png" />
            <div class="text-over" v-if="item.homeName || item.awayName">
              <!-- {{ item.leagueName }} -->
              {{ item.homeName }}
              vs
              {{ item.awayName }}
            </div>
            <div class="text-over" v-else>{{ item.leagueName }} {{ item.anchorTitle }}</div>
          </div>
          <div class="flex-x-between anchor_card_text">
            <img class="anchor_card_text_icon" v-if="item.gameId" :src="handleGameIdList(item.gameId)?.logo" alt="">
            <div v-else></div>
            <div v-if="item.isReservation" class="hint">{{ $t('预告') }}</div>
            <div v-else>
              <img class="native_img" v-if="item.anchor" src="https://img.pandascore.live/default/170367367102695527.jpg"
                alt="" srcset="">
              <img class="native_img" v-else
                :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/170289644429111560.jpg' : 'https://img.pandascore.live/static/origin_live.png'"
                alt="" srcset="">
            </div>
          </div>
        </div>
      </div>
      <div class="empty" v-if="list.length == 0 && currentTab !== 0">
        <div class="empty_icon">
          <img src="../assets/img/empty.png" alt="">
        </div>
        <div class="text">{{ $t('暂无数据') }}</div>
      </div>
    </div>

    <div class="equity">
      {{ bottomInfo }}
    </div>
    <div class="disclaimer">
      <a @click="goAgreement('/protocol/1')" target="_blank">{{ $t('用户服务协议') }}</a>
      <a @click="goAgreement('/protocol/2')" target="_blank">{{ $t('隐私政策') }}</a>
      <a @click="goAgreement('/protocol/4')" target="_blank">{{ $t('免责声明') }}</a>
      <a @click="goAgreement('/protocol/5')" target="_blank">{{ $t('权限详情') }}</a>
    </div>
  </div>
  <Footer />

</template>
<script lang="ts" setup>
const { t } = useI18n();
const router = useRouter();
const token = useCookie("token");
const currentTab = ref(1);
const userInfo = (useCookie("userInfo") as any) || {};
const tabsList = ref([])
const id = ref('668cfbb063abf516827a2dc4')
const matchList = ref([]) as any;
const listBanner = ref([]) as any;
const list = ref([]) as any;
const recommendList = ref([]) as any;
const usersList = ref([]) as any;
const lang = useCookie("lang")
const bottomInfo = ref('')
const loading = ref(true);
const dayjs = useDayjs();
const config = useRuntimeConfig();

onMounted(() => {
  const ws = new WebSocket(`${config.public.NUXT_JAVA_WS}/live?os=app`);
  ws.addEventListener("open", () => {
    console.log("<======连接成功======>");
  });
  ws.addEventListener("message", ({ data }) => {
    const res = JSON.parse(data);
    if (!res) return;
    handleMessage(res);
  });
});
const handleMessage = (data: any) => {
  if (data.channel && data.channel === "ONLINE") {
    // if (!data.data.matchId) return false;

    // 更新 list 中所有匹配的项
    list.value.forEach((item: any) => {
      if (item.gameId == data.data.gameId && item.matchId == data.data.matchId) {
        item.onlineNum = data.data.onlineNum;
      }
    });

    // 更新 matchList 中所有匹配的项
    matchList.value.forEach((item: any) => {
      if (item.gameId == data.data.gameId && item.matchId == data.data.matchId) {
        item.onlineNum = data.data.onlineNum;
      }
    });

    // 更新 recommendList 中所有匹配的项
    recommendList.value.forEach((item: any) => {
      if (
        (item.gameId == data.data.gameId && item.matchId == data.data.matchId) || 
        item.roomId == data.data.matchId
      ) {
        item.onlineNum = data.data.onlineNum;
      }
    });
  }
};

const followUser = async (isAttention: any, anchorId: any) => {
  if (!token.value) navigateTo('/login')
  const { result, status } = await useRequest.get("/java/user/followUser", {
    userId: anchorId,
    isFollow: !isAttention,
  });
  if (status === "success") {
    showToast(t("设置成功"));
    attentionAnchor();
  }
}
const attentionAnchor = async () => {
  const { result, status } = await useRequest.get("/java/search/attentionAnchor", {
    grade: 0,
  });
  if (status === "success") {
    usersList.value = result;
  }
}
const onClickTab = (e: any) => {
  loading.value = true;
  id.value = tabsList.value[e.name].id;
  if (!userInfo.value && currentTab.value == 0) {
    showToast(t("请先登录, 再进行操作"));
    router.push("/login");
    return
  }
  list.value = [];
  // 关注
  if (currentTab.value == 0) {
    attentionAnchor();
  }
  // 推荐
  if (currentTab.value == 1) {
    recommend(currentTab.value - 1);
  } else {
    init(currentTab.value === 0 ? 7 : currentTab.value - 1);
  }
  handleMatch();
};
const power = () => {
  router.push(
    `/user/power`
  );
}
// 外链
const goAgreement = (url: string) => {
  window.location.href = url
};


const handleAttention = async (e: any) => {
  if (!token.value) {
    showToast(t("请先登录, 再进行操作"));
    router.push("/login");
  } else {
    const { status } = await useRequest.post("/java/match/attention", {
      gameId: e.gameId,
      matchId: e.matchId,
      attention: e.isAttention ? false : true,
    });
    if (status === "success") {
      if (e.isAttention) {
        showToast(t("取消关注成功"));
      } else {
        showToast(t("关注成功"));
      }
      matchList.value = matchList.value.map((item: any) => {
        if (item.matchId === e.matchId) {
          item.isAttention = !item.isAttention;
        }
        return item;
      });
    }
  }
};

const handleDetail = (e: any) => {
  if (currentTab.value === 0) {
    //if (!e.matchId && e.live !== 2) {
    //showToast(t("暂无直播~"));
    //return
    //}
    if (e.roomStatus === 2) {
      e.anchor = true;
      e.anchorLiveId = e.liveId;
    }
  }

  if (e.roomId) {
    router.push(
      `/live/${e.roomId}`
    );
    return
  }
  if (e.live === 2) {
    router.push(
      `/customLive/${e.liveId}`
    );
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
// 赛程
const handleMatch = async () => {
  const { result, status } = await useRequest.get("/java/v2/match/hot", {
    pageIndex: 0,
    pageSize: 10,
    id: id.value,
  });
  if (status === "success") {
    matchList.value = result.records;
    loading.value = false;
  }
};
// const abroadType = ref(lang.value == 'zh_CN' ? 'DOMESTIC' : 'FOREIGN')
const abroadType = ref("DOMESTIC");

const CHANNEL = config.public.NUXT_CHANNEL
if (CHANNEL == 'ty122') {
  abroadType.value = 'DOMESTIC'
}
// 获取Banner列表
const handleListBanner = async () => {
  const { result, status } = await useRequest.get(
    `/java/advertise/banners/live/app/${abroadType.value}`
  );
  if (status === "success") {
    listBanner.value = result;
  }
};

const goldAnchor = async (e: any) => {
  if (!userInfo.value) {
    router.push("/login");
  } else {
    const { result, status } = await useRequest.post(
      "/java/orderpay/goldAnchor",
      {
        matchId: e.matchId,
        liveId: e.anchorLiveId,
        gameId: e.gameId,
      }
    );
    if (status == "success") {
      router.push(
        `/detail/${e.matchId}?game_id=${e.gameId}&liveId=${e.anchorLiveId}&liveType=2`
      );
    }
  }
};
const recommend = async () => {
  const { result, status } = await useRequest.get(
    "/java/v2/m/match/recommend",
    {
      id: id.value,
    }
  );
  if (status === "success") {
    recommendList.value = result.hot;
    list.value = result.news;
  }
};
const init = async (type: any) => {
  list.value = []
  recommendList.value = []
  const { result, status } = await useRequest.get(
    "/java/v3/search/gameMatchLive",
    {
      id: id.value,
    }
  );
  if (status === "success") {
    list.value = result;
  }
};
const handleSearch = () => {
  // console.log(id.value)
  router.push(`/searchAll`);
};
const handleJump = (url: any) => {
  if (!userInfo.value) {
    router.push("/login");
  } else {
    router.push(url);
  }
};
const liveMemus = async () => {
  const { result, status } = await useRequest.get(
    "/java/v2/match/liveMemus");
  if (status === "success") {
    tabsList.value = result;
    bottomInfo.value = JSON.parse(localStorage.getItem('config'))?.bottomInfo || ''

    // id.value = result[1].id;
  }
};
// const getConfig = async () => {
// 	const { result, status } = await useRequest.get(`/java/system/config`, {});
// 	if (status === "success") {
// 		bottomInfo.value = result?.bottomInfo || ''
// 	}
// };
// getConfig();
liveMemus();
handleMatch();
recommend();
handleListBanner();
</script>
<style lang="less" scoped>
.van_loading {
  margin: .8rem 0;
}

.hint {
  width: .43rem;
  height: .14rem;
  background: #F16F12;
  border-radius: .07rem;
  font-weight: 600;
  font-size: .1rem;
  color: #FFFFFF;
  line-height: .13rem;
  text-align: center;
}

.user_box {
  width: auto;
  overflow-x: scroll;
  padding: 0 .12rem;

  .user_list {
    width: 1.48rem !important;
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

      // margin-left: .1rem;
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
}

.follow_tab {
  font-weight: 400;
  font-size: .14rem;
  color: #000000;
  line-height: .20rem;
  text-align: left;
  position: relative;
  margin: .1rem 0 .06rem 0;
  padding-left: .18rem;
}

.follow_tab::after {
  content: "'";
  width: .03rem;
  height: .08rem;
  background: #550CEC;
  border-radius: .01rem;
  position: absolute;
  left: .12rem;
  top: .05rem;
}


.disclaimer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  // padding: 0 .48rem;
  padding: 0 .1rem;
  margin-top: .18rem;

  a {
    font-size: .10rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #000000;
    line-height: .14rem;
    text-decoration: underline;
  }
}

.equity {
  margin: .32rem auto 0;
  width: 3.20rem;
  // height: .42rem;
  font-size: .10rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  color: #000000;
  line-height: .14rem;
  text-align: center;
}

.new {
  margin-top: .17rem;
  margin-left: .13rem;

  .moent {
    font-size: 12px;
    // font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #868686;

    // line-height: 17px;
    img {
      width: .18rem;
      height: .18rem;
    }
  }

  img {
    width: .85rem;
    height: .19rem;
  }
}

.swipe_con {
  width: 3.70rem;
  margin: 0 auto;
  border-radius: 8px;
  // overflow: hidden;

  img {
    width: 100%;
  }
}

:deep(.van-tabs__nav) {
  background: #fff;

  .van-tab {
    line-height: 0.44rem;
    font-size: 0.16rem;
    color: #000000;
    flex: none;
    padding: 0 0.2rem;
  }

  .van-tab--active {
    font-size: 0.21rem;
    // color: #E1284C;
    color: var(--primary-color) !important;
  }

  .van-tabs__line {
    // display: none;
    background-color: var(--primary-color) !important;

  }
}

:deep(.swipe_con) {
  .van-swipe__indicators {
    left: 90%;

    .van-swipe__indicator {
      width: 0.08rem;
      height: 0.04rem;
      border-radius: 0.02rem;
      background: rgba(255, 255, 255, 0.1);
    }

    .van-swipe__indicator--active {
      background: rgba(255, 255, 255, 0.3);
    }
  }
}

.anchor {
  background: #F4F4F4;
  padding-bottom: 1rem;
  min-height: 100vh;

  .match {
    width: auto;
    overflow-x: scroll;
    padding: 0 0.06rem;
    // margin-bottom: 0.1rem;
    margin-top: 0.1rem;

    .match_card {
      height: 0.94rem;
      // background: rgba(0, 0, 0, 0.03);
      background: #FFFFFF;
      box-shadow: 0 .02rem .02rem 0 rgba(0, 0, 0, 0.08), inset 0 .03rem .02rem 0 #FFFFFF;
      // border-radius: 4px;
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

      .match_hot{
        display: flex;
        justify-content: center;
        align-items: center;
        .match_hot_img{
          width: 0.08rem;
          margin-right: 0.04rem;
        }
        .match_hot_num{
          font-size: 0.1rem;
        }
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
        }

        .team_button {
          // width: 52px;
          // height: 24px;

          img {
            width: 0.16rem;
            height: 0.15rem;
          }

          // background: #000000;
          //background: var(--primary-color);
          // border-radius: 12px;
          // color: #fff;
          // display: flex;
          // font-size: 0.1rem;
          // font-weight: 500;
          // justify-content: center;
          // align-items: center;
        }

        .team_sebutton {
          img {
            width: 0.16rem;
            height: 0.15rem;
          }

          // width: 52px;
          // height: 24px;
          // background: #F8F8F8;
          // border-radius: 12px;
          // opacity: 0.45;
          // border: 1px solid #000000;
          // display: flex;
          // font-size: 0.1rem;
          // font-weight: 500;
          // justify-content: center;
          // align-items: center;
        }
      }
    }
  }

  .anchor_list {
    width: 100%;
    padding: 0 0.05rem;
    flex-flow: wrap;

    .anchor_card {
      width: 1.8rem;
      margin-top: 0.14rem;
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
        // position: absolute;
        // top: 72%;
        // left: 50%;
        // transform: translateX(-50%);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
        margin: 0 auto;
        margin-top: 0.12rem;
      }

      .anchor_card_cover_text {
        width: 100%;
        // height: 100%;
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
          > span {
            width: 1.4rem;
          }

          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          padding-left: 0.06rem;
          // background: linear-gradient(
          //   180deg,
          //   rgba(0, 0, 0, 0) 0%,
          //   rgba(0, 0, 0, 0.3) 100%
          // );
          // height: 38px;
          background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.75) 100%);
          line-height: 0.22rem;
          font-size: 0.12rem;
          color: #fff;
          .anchor_card_hot{
            display: flex;
            justify-content: center;
            align-items: center;
            img{
              width: 0.08rem;
              margin-right: 0.04rem;
            }
            span{
              color: #fff;
              font-size: 0.1rem;
            }
          }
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

        .anchor_card_vs_img {
          width: .36rem;
          height: .12rem;
          margin-right: .02rem;
        }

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
}


.my_tabs .van-tab {
  color: #000 !important;
  font-size: 0.14rem !important;
  font-weight: 400 !important;

}

.my_tabs :deep(.van-tab--grow) {
  padding: .167rem !important;
}

.my_tabs .van-tab--active {
  color: #000 !important;
  font-size: 0.21rem !important;
  font-weight: 500 !important;
}

.my_tabs .van-tab--card.van-tab--active {
  background-color: #000 !important;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 0.8rem;
  font-size: 0.14rem;
  font-weight: 500;
  color: #000000;
  opacity: 0.35;

  img {
    width: 1.32rem;
    height: 1.07rem;
  }

  .text {
    margin-top: 0.18rem;
  }
}

.top_row {
  padding: 0.1rem 0.12rem;
  background: #fff;

  .bf_logo {
    width: 0.66rem;
  }

  .action_icon {
    width: 0.36rem;
    margin-right: 0.06rem;
  }

  .search_box {
    // width: 1.86rem;
    position: relative;
    margin-left: 0.12rem;
    margin-right: 0.06rem;

    .search_click {
      width: 100%;
      height: 100%;
      position: absolute;
      z-index: 2;
    }
  }
}

:deep(.van-search) {
  padding: 0 !important;
  background: transparent !important;
}
</style>