<template>
  <div>
    <div class="flex flex-row flex-y-center top_row">
      <img class="back_icon" @click="handleCallBack"
        src="https://img.pandascore.live/static/_z2btguv3yM32rkz4rqNq_60_54.png" alt="">
      <van-search v-model="keyword" shape="round" show-action :placeholder="$t('大司马解说')" @search="onSearch">
        <template #action>
          <div @click="onSearch">{{ $t('搜索') }}</div>
        </template>
      </van-search>
    </div>
    <template v-if="!keyword">
      <div class="flex flex-x-between search_his_text">
        {{ $t('搜索历史') }}
        <img @click="handleClearHis" class="search_his_icon"
          src="https://img.pandascore.live/static/XWLQ6b1BliPWvwn1Y6N2T_48_48.png" alt="">
      </div>

      <div class="flex flex-row flex-wrap his_item_box" v-if="historyList && historyList.length > 0">
        <div class="his_item flex-center" @click="historyClick(item)" v-for="(item, index) in historyList" :key="index">
          {{ item }}</div>
      </div>
      <div class="flex flex-row flex-wrap his_item_box_empty" v-if="!historyList || historyList.length === 0">{{
        $t('暂无搜索历史') }}
      </div>
    </template>
    <template v-if="keyword && resultList.length > 0">
      <div class="flex-x-between anchor_list" v-if="resultList && resultList.length > 0">
        <div class="anchor_card flex-col" v-for="(item, index) in resultList" :key="index" @click="handleDetail(item)">
          <div class="anchor_glod_con" v-show="item.anchor">
            <!-- <span class="llk"></span> -->
            <div class="flex-y-center anchor_card_cover_text" v-if="item.anchorName">
              <img src="../assets/img/suo.png" alt="" v-if="item.hasPay == false && item.gold != 0">
              <span>{{ item.anchorName }}{{ $t('正在直播') }}...</span>
            </div>
            <div class="anchor_glod" v-if="item.hasPay == false && item.gold != 0">{{ item.gold }}{{ $t('金币解锁') }}</div>
          </div>

          <div class="anchor_card_cover">
            <img class="anchor_card_cover_img" :src="item.liveImage" alt="">
            <div class="anchor_card_cover_hot" v-show="item.popularity">
              <img src="https://img.pandascore.live/default/1700643272253huore@2x.png" alt="">
              {{ item.popularity }}
            </div>
            <div class="anchor_card_name">
              <span v-show="item.anchor">
                {{ item.anchorTitle }}
              </span>
              <span v-show="!item.anchor">
                {{ $t('原生直播') }}<span v-show="item.language">-{{ item.language }}</span>
              </span>
            </div>

          </div>
          <div class="anchor_card_vs">
            <div class="text-over">{{ item.homeName }} vs {{ item.awayName }}</div>
          </div>
          <div class="flex-y-center anchor_card_text" v-if="item.leagueName">
            <img class="anchor_card_text_icon" :src="item.gameIcon" alt="">
            <div class="text-over">{{ item.leagueName }}</div>
          </div>
        </div>
      </div>
    </template>
    <div class="empty" v-if="isReload && resultList.length === 0">
      <div class="empty_icon">
        <img src="../assets/img/empty.png" alt="">
      </div>
      <div class="text">{{ $t('暂无数据') }}</div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();
const keyword = ref("");
const router = useRouter();
const route = useRoute();
const id = ref(route.query.id);
const historyList = ref([]) as any;
const resultList = ref([] as any);
const userInfo = (useCookie("userInfo") as any) || {};
const isReload = ref(false); //是否有查询结果
// 搜索
const onSearch = async () => {
  if (keyword.value) {
    historyList.value.push(keyword.value);
    historyList.value = [...new Set(historyList.value)];
    localStorage.setItem("historyList", JSON.stringify(historyList.value));
  }
  const { result, status } = await useRequest.get("/java/V3/match/getGameMatchLive", {
    keyword: keyword.value,
    typeScreen: 0,
    id: id.value
    // type: gameId.value,
  });
  if (status === "success") {
    resultList.value = result || [];
    isReload.value = true;
  }
};
const handleDetail = (e: any) => {
  if (e.hasPay == false && e.gold != 0) {
    showConfirmDialog({
      title: t("确认"),
      message:
        t("需要解锁之后可以观看直播,点击确认按钮之后将花费") +
        e.gold +
        t("金币解锁该直播间"),
    })
      .then(() => {
        goldAnchor(e);
      })
      .catch(() => { });
  } else {
    if (e.roomId) {
      router.push(
        `/live/${e.roomId}`
      );
      return
    }
    // 主播直播
    if (e.anchor && e.anchor == true) {
      router.push(
        `/detail/${e.matchId}?game_id=${e.gameId}&liveId=${e.anchorLiveId}&liveType=2`
      );
    } else {
      // 视频直播
      router.push(
        `/detail/${e.matchId}?game_id=${e.gameId}&liveType=1`
      );
    }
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
const handleCallBack = () => {
  router.push(`/anchor`);
};
const handleClearHis = () => {
  historyList.value = [];
  localStorage.setItem("historyList", JSON.stringify(historyList.value));
};
const historyClick = (item: any) => {
  keyword.value = item;
  isReload.value = false;
  onSearch();
};
const hisList = JSON.parse(localStorage.getItem("historyList"));
if (hisList) {
  historyList.value = [...new Set(hisList)];
}
</script>

<style lang="less" scoped>
.top_row {
  padding: 0.13rem 0.16rem;
}

.back_icon {
  width: 0.2rem;
  margin-right: 0.08rem;
}

.search_his_text {
  padding: 0.16rem;
  font-size: 0.14rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 600;

  .search_his_icon {
    width: 0.16rem;
  }
}

.his_item_box {
  padding: 0 0.16rem;
}

.his_item_box_empty {
  padding: 0 0.16rem;
  color: #999;
}

.his_item {
  height: 0.3rem;
  padding: 0 0.12rem;
  background: #f5f6f8;
  border-radius: 0.15rem;
  margin-right: 0.12rem;
  margin-bottom: 0.14rem;
  font-size: 0.14rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
}

.anchor_list {
  width: 100%;
  padding: 0 0.05rem;
  flex-flow: wrap;
  // background: #F4F4F4;
  // height: auto;

  .anchor_card {
    width: 1.8rem;
    margin-top: 0.14rem;
    // overflow: hidden;
    position: relative;
    // background: #fff;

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
      // padding: 0 0.12rem;
      position: relative;
      z-index: 1;
      font-size: 0.12rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #ffffff;
      line-height: 0.17rem;
      // display: flex;
      // justify-content: center;
      // align-items: center;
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
      border-radius: 0.06rem;
      overflow: hidden;

      .anchor_card_name {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 100%;
        padding: 0 0.06rem;
        background: linear-gradient(180deg,
            rgba(0, 0, 0, 0) 0%,
            rgba(0, 0, 0, 0.3) 100%);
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

        background: rgba(0, 0, 0, 0.3);
      }

      .anchor_card_cover_hot {
        position: absolute;
        right: 0.05rem;
        top: 0.07rem;
        padding-left: 0.09rem;
        padding-right: 0.05rem;
        background: rgba(0, 0, 0, 0.55);
        color: #fff;
        font-size: 0.12rem;
        border-radius: 0.07rem;

        img {
          position: absolute;
          left: -0.07rem;
          top: 0;
          width: 0.14rem;
          height: 0.14rem;
        }
      }
    }

    .anchor_card_vs {
      padding: 0 0.06rem;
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
      width: 100%;
      background: #f2f2f2;
      padding: 0 0.06rem;
      font-size: 0.12rem;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #303133;

      .anchor_card_text_icon {
        width: 0.16rem;
        height: 0.16rem;
        margin-right: 0.04rem;
        flex-shrink: 0;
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

:deep(.van-search) {
  padding: 0 !important;
  flex: 1;
}

:deep(.van-search__content) {
  // width: 2.5rem !important;
}

:deep(.van-search__action) {
  font-size: 0.16rem !important;
  padding-left: 0.17rem !important;
  padding-right: 0 !important;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 1.8rem;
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
</style>