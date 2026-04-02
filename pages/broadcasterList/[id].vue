<template>
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />

  <div class="anchor flex-col" v-else>
    <NavBar :title="type === 1 ? $t('热门赛事') : $t('最新赛事')" />
    <div class="flex-x-between anchor_list" v-if="list.length > 0">
      <div class="anchor_card flex-col" v-for="(item, index) in list" :key="index" @click="handleDetail(item)">
        <div class="anchor_glod_con" v-if="item.hasPay == false && item.gold != 0">
          <span class="llk"></span>
          <div class="flex-y-center anchor_card_cover_text">
            <img src="../assets/img/suo.png" alt="">
            <span>{{ item.anchorName }}{{ $t('正在直播') }}...</span>
          </div>
          <div class="anchor_glod">{{ item.gold }}{{ item.payType === 'DIAMOND' ? $t('钻石解锁') : $t('金币解锁') }}</div>
        </div>

        <div class="anchor_card_cover">
          <img class="anchor_card_cover_img" :src="item.liveImage" alt="">
          <div class="anchor_card_cover_hot flex flex-y-center flex-x-between">
            <img class="game_icon" v-if="item.gameId" :src="handleGameIdList(item.gameId)?.logo" alt="">
            <div v-else></div>
            <div v-if="item.isReservation" class="hint">{{ $t('预告') }}</div>
            <div v-else>
              <img class="native_img" v-if="item.anchor" src="https://img.pandascore.live/default/170367367102695527.jpg"
                alt="" srcset="">
              <img class="native_img" v-else
                :src="lang == 'zh_CN' ? 'https://img.pandascore.live/default/170289644429111560.jpg' : 'https://img.pandascore.live/static/origin_live.png'"
                alt="" srcset="">
            </div>
            <!-- <img class="right_icon" v-if="!item.anchor" src="../assets/img/ys_live.png" alt=""> -->
            <!-- <img class="right_icon" v-if="item.anchor" src="../assets/img/live_icon.png" alt=""> -->
          </div>
          <div class="flex flex-y-center flex-x-between anchor_card_name">
            <span>
              {{ item.anchor ? item.anchorName : ` ${$t('原生直播')}${'-' + item.language}` }}
            </span>
            <div class="flex flex-y-center" v-if="item.popularity">
              <img class="hot_icon" src="../assets/img/hot.png" alt="">
              {{ item.popularity }}
            </div>
          </div>

        </div>

        <div class="anchor_card_vs flex-y-center">
          <img class="anchor_card_vs_img" v-if="item.viewStyle == 2" src="https://img.pandascore.live/static/vip5.png" />
          <div v-if="item.anchor" class="text-over">{{ item.anchorTitle }}</div>
          <div v-if="!item.anchor" class="text-over">{{ item.leagueName }} {{ item.homeName }} vs {{ item.awayName }}
          </div>
        </div>
      </div>
    </div>
    <div class="empty" v-else>
      <div class="empty_icon">
        <img src="../assets/img/empty.png" alt="">
      </div>
      <div class="text">{{ $t('暂无数据') }}</div>
    </div>

  </div>

</template>
<script lang="ts" setup>
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const userInfo = (useCookie("userInfo") as any) || {};
const list = ref([]) as any;
const type = ref(Number(route.query.type));
const id = ref(route.params.id);
const lang = useCookie("lang")
const loading = ref(true);

// console.log(route)
const handleDetail = (e: any) => {
  if (e.hasPay == false && e.gold != 0) {
    showConfirmDialog({
      title: t("确认"),
      message:
        t("需要解锁之后可以观看直播,点击确认按钮之后将花费") +
        e.gold +
        t("金币解锁该直播间")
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
    if (e.live === 2) {
      router.push(
        `/customLive/${e.liveId}`
      );
    } else if (e.anchor && e.anchor == true) {
      // 主播直播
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
        gameId: e.gameId
      }
    );
    if (status == "success") {
      router.push(
        `/detail/${e.matchId}?game_id=${e.gameId}&liveId=${e.anchorLiveId}&liveType=2`
      );
    }
  }
};
const init = async () => {
  const { result, status } = await useRequest.get("/java/v3/search/gameMatchLive", {
    id: id.value,
    typeScreen: 0
  });
  if (status === "success") {
    console.log(111)
    list.value = result;
    loading.value = false;

    // if (type.value === 1) {
    //   list.value = result?.hot;
    // } else {
    //   list.value = result?.news;
    // }
  }
};

init();
</script>
<style lang="less" scoped>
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

.swipe_con {
  width: 3.43rem;
  margin: 0 auto;
  border-radius: 8px;
  overflow: hidden;

  img {
    width: 100%;
  }
}

:deep(.van-tabs__nav) {
  background: #f0f2f5;

  .van-tab {
    line-height: 0.44rem;
    font-size: 0.16rem;
    color: #000000;
    flex: none;
    padding: 0 0.2rem;
  }

  .van-tab--active {
    font-size: 0.24rem;
  }

  .van-tabs__line {
    display: none;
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
  background: #f0f2f5;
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
      background: rgba(0, 0, 0, 0.03);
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
      border-radius: 4px;
      box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.08);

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
        //width: 0.96rem;
        padding: 0 .02rem;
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
        border-radius: 0.06rem;
        overflow: hidden;

        .native_img {
          height: .14rem;
          width: .43rem;
        }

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
          width: 100%;
          padding: 0.07rem 0.06rem;
          color: #fff;
          font-size: 0.12rem;
          border-radius: 0.07rem;

          .game_icon {
            width: 0.14rem;
            height: 0.14rem;
          }

          .right_icon {
            height: 0.14rem;
          }
        }

        .hot_icon {
          width: 0.12rem;
          margin-right: 0.04rem;
        }
      }

      .anchor_card_vs {
        padding: 0 0.06rem;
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
}

.my_tabs .van-tab {
  color: #000 !important;
  font-size: 0.14rem !important;
  font-weight: 400 !important;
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

.top_row {
  padding: 0.1rem 0.12rem;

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

.icon_row {
  padding: 0.1rem 0.13rem;
  color: #858585;
  font-size: 0.12rem;

  .icon_img {
    width: 0.85rem;
  }

  .more_icon {
    width: 0.1rem;
  }
}
</style>
