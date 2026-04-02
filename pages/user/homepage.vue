<template>
  <div class="homepage">
    <div class="navbar" @click="onClickLeft">
      <img src="../../assets/img/whiteback.png" alt />
      <span v-if="userId == myuserInfo.uid">{{ $t('个人主页') }}</span>
      <span v-else>{{ userInfo.name }}</span>
    </div>
    <div class="h_all">
      <div class="bg_img">
        <img src="https://img.pandascore.live/static/info_bg.png" alt="">
      </div>
    </div>
    <div class="avater">
      <img src="../../assets/img/rigth_r.png" alt class="right_r" />
      <div class="avater_img">
        <img :src="userInfo.avatar" alt />
      </div>
      <img src="../../assets/img/left_r.png" alt class="left_r" />
    </div>
    <div class="h_content">
      <div class="username">
        <span>{{ userInfo.name }}</span>
        <span class="level">LV.{{ userInfo.grade }}</span>
      </div>
      <div class="h_des">
        <span v-if="userInfo.description == ''">{{ $t('暂无简介') }}</span>
        <span v-else>{{ userInfo.description }}</span>
      </div>
      <div class="h_btn">
        <div class="left_list">
          <div class="love">
            <span>{{ $t('粉丝') }}</span>
            <span>{{ userInfo.followerCount }}</span>
          </div>
          <div class="attetion">
            <span>{{ $t('关注') }}</span>
            <span>{{ userInfo.followingCount }}</span>
          </div>
        </div>
        <div class="revise" @click="goEdit" v-if="userId == myuserInfo.uid">
          <img src="../../assets/img/revise.png" alt />
          <span>{{ $t('编辑资料') }}</span>
        </div>
        <div class="concern" v-else>
          <!-- <span>{{ $t('关注') }}</span> -->
          <span>{{ $t('已关注') }}</span>
        </div>

      </div>
      <div class="h_item">
        <div class="item" :class="{ isactive: activeIndex == index }" v-for="(item, index) in iniItem" :key="index"
          @click="swithItem(index)">
          <img :src="item.avater_img" v-if="activeIndex == index" />
          <img :src="item.img" v-else />
          <span v-if="activeIndex == index">{{ $t(item.name) }}</span>
        </div>
      </div>
      <div class="empty" v-if="newsList.length == 0">
        <div class="empty_icon">
          <img src="../../assets/img/empty.png" alt="">
        </div>
        <div class="text">{{ $t('暂无数据') }}</div>
      </div>
      <div class="tie_content" v-if="newsList.length > 0">
        <div v-if="newsType == 1">
          <van-list v-model:loading="fetchLoading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
            :finished-text="$t('没有更多了')" @load="onLoad">
            <template v-for="(item, index) in newsList" :key="index">
              <NuxtLink class="info_card flex-row zixun" v-if="item"
                :to="`/news?newsId=${item.newsId}&nid=${item.nid}&newsType=${item.newsType}`">
                <div class="flex-col flex-x-between">
                  <div class="info_title">{{ item.title }}</div>
                  <div class="flex-y-center info_bot">
                    <div class="info_source">{{ item.userName }}</div>
                    <div class="flex-y-center info_comment">
                      <img class="info_icon" src="https://img.pandascore.live/static/YUiXdO3tV6z8rE0Ulr9lr_30_33.png"
                        alt />
                      {{ item.commentCount }}
                    </div>
                    <div class="flex-y-center info_zan">
                      <img class="info_icon" src="https://img.pandascore.live/static/nNm7BrtMO7SFwH5GJ3VPS_30_33.png"
                        alt />
                      {{ item.likeCount }}
                    </div>
                  </div>
                </div>
                <img class="info_img" :src="item.coverUrl" alt />
              </NuxtLink>
            </template>
          </van-list>
        </div>

        <div v-if="newsType == 3">
          <van-list v-model:loading="fetchLoading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
            :finished-text="$t('没有更多了')" @load="onLoad">
            <template v-for="(item, index) in newsList" :key="index">
              <NuxtLink class="info_card video_flex" v-if="item"
                :to="`/news?newsId=${item.newsId}&nid=${item.nid}&newsType=${item.newsType}`">
                <div class="info_avatar">
                  <img :src="item.userAvatar" alt="">
                  <div class="nickname">
                    <div>{{ item.userName }}</div>
                    <div class="time">{{ publishTime[index] }}</div>
                  </div>
                </div>
                <div class="flex-col flex-x-between v_ct">
                  <div class="info_tit">{{ item.title }}</div>
                </div>
                <img class="video_cover_img" :src="item.coverUrl" alt />
                <div class="video_icon">
                  <img src="../../assets/img/video.png" alt="">
                </div>
              </NuxtLink>
            </template>
          </van-list>
        </div>
        <div v-if="newsType == 2">
          <van-list v-model:loading="fetchLoading" :immediate-check="false" :finished="isEnd" :loading-text="$t('加载中')"
            :finished-text="$t('没有更多了')" @load="onLoad">
            <template v-for="(item, index) in newsList" :key="index">
              <NuxtLink class="info_card video_flex" v-if="item"
                :to="`/news?newsId=${item.newsId}&nid=${item.nid}&newsType=${item.newsType}`">
                <div class="info_avatar">
                  <img :src="item.userAvatar" alt="">
                  <div class="nickname">
                    <div>{{ item.userName }}</div>
                    <div class="time">{{ publishTime[index] }}</div>
                  </div>
                </div>
                <div class="flex-col flex-x-between v_ct">
                  <div class="info_tit">{{ item.title }}</div>
                </div>
                <div v-for="(elem, i) in item.pics" :key="i">
                  <img class="tie_cover" :src="elem" alt />
                </div>
                <div class="flex-y-center info_bot">
                  <div class="topicLogo">
                    <img :src="item.topicLogo" alt="">
                    <span>{{ item.topicTitle }}</span>
                  </div>
                  <div class="flex-y-center info_comment">
                    <img class="info_icon" src="https://img.pandascore.live/static/YUiXdO3tV6z8rE0Ulr9lr_30_33.png" alt />
                    {{ item.commentCount }}
                  </div>
                  <div class="flex-y-center info_zan">
                    <img class="info_icon" src="https://img.pandascore.live/static/nNm7BrtMO7SFwH5GJ3VPS_30_33.png" alt />
                    {{ item.likeCount }}
                  </div>
                </div>
              </NuxtLink>
            </template>
          </van-list>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang='ts' setup>
import { useRoute } from "vue-router";
import no_zixun from "../../assets/img/no_zixun.png";
import zxun_active from "../../assets/img/zxun_active.png";
import no_video from "../../assets/img/no_video.png";
import video_active from "../../assets/img/video_active.png";
import no_tie from "../../assets/img/no_tie.png";
import tie_active from "../../assets/img/tie_active.png";
const newsType = ref(1)
const route = useRoute();
const router = useRouter();
const userId = route.query.userId;
const userInfo = ref({});
const myuserInfo = (useCookie("userInfo") as any) || {};
const activeIndex = ref(0);
const newsList = ref([]);
const publishTime = ref([]);
const newsIndex = ref(0);
const loading = ref(true);
const fetchLoading = ref(true);
const isEnd = ref(false);
const config = useRuntimeConfig();

const iniItem = ref([
  {
    img: no_zixun,
    avater_img: config.public.NUXT_CHANNEL === 'hongkong' ? "https://img.pandascore.live/static/zxun_active.png" : zxun_active,
    name: "资讯"
  },
  {
    img: no_video,
    avater_img: config.public.NUXT_CHANNEL === 'hongkong' ? "https://img.pandascore.live/static/video_active.png" : video_active,
    name: "视频"
  },
  // {
  //   img: no_tie,
  //   avater_img: config.public.NUXT_CHANNEL === 'hongkong' ? "https://img.pandascore.live/static/tie_active.png" : tie_active,
  //   name: "帖子"
  // }
]);
const onClickLeft = () => {
  history.back();
};
const goComment = (url: string) => {
  window.location.href = url
}
const swithItem = (index: any) => {
  activeIndex.value = index
  if (index == 0) {
    newsType.value = 1
  } else if (index == 1) {
    newsType.value = 3
  } else {
    newsType.value = 2
  }
  newsList.value = []
  getUserNews(newsType.value);

}

const getUserNews = async (type: any) => {
  const { result, status } = await useRequest.get(`/java/user/getUserNews`, {
    // userId: "225",
    userId: userId,
    // userId:'253',
    type: type,
    // pageIndex:0
    pageIndex: newsIndex.value
  });
  fetchLoading.value = false;
  loading.value = false;
  if (status === "success") {
    if (result && result.length > 0) {
      newsList.value = newsList.value.concat(result);
    } else {
      isEnd.value = true;
    }
  }

  result.forEach(item => {
    var str = item.publishTime;
    var index = str.lastIndexOf('T');
    var res = str.substring(0, index);
    publishTime.value.push(res)

  });
};
const onLoad = () => {
  newsIndex.value = newsIndex.value + 1;
  getUserNews(newsType.value);
};
const goEdit = () => {
  // router.push('/user/edit')
  router.replace(`/user/edit?userId=${userId}`);
}
// const getUserNews = async (type:any) => {
//     const {result,status} = await useRequest.get(`/java/user/getUserNews`,{
//         // userId:userId,
//         userId:'257',
//         type:type,
//         pageIndex:0
//     })
//     if(status === "success"){
//         inforMation.value = result
//         console.log(inforMation.value);
//         inforMation.value.forEach(item => {

//             var str = item.publishTime;
//             var index = str.lastIndexOf('T');
//             var res = str.substring(0,index);
//             publishTime.value.push(res)

//         });
//         console.log( publishTime.value);

//     }
// }

const init = async () => {
  const { result, status } = await useRequest.get(`/java/user/info`, {
    userId: userId
  });
  if (status === "success") {
    userInfo.value = result;
  }
};
init();
getUserNews(newsType.value);
</script>
<style lang="less" scope>
.homepage {
  position: relative;
  min-height: 100vh;

  .navbar {
    position: absolute;
    left: 0;
    top: 0.06rem;
    padding-left: 0.06rem;
    display: flex;
    align-items: center;

    img {
      width: 0.41rem;
      height: 0.41rem;
    }

    span {
      font-size: 0.16rem;
      font-weight: 500;
      color: #ffffff;
      padding-left: 1.1rem;
    }
  }

  .h_all {
    .bg_img {
      width: 3.75rem;
      height: 2.17rem;
      background-size: 100%;

      img {
        width: 100%;
        height: 100%;
      }
    }
  }

  .avater {
    position: absolute;
    top: 1.32rem;
    width: 1.1rem;
    // background: #ffffff;
    z-index: 9;
    display: flex;
    align-items: center;

    >img {
      width: 0.16rem;
      height: 0.16rem;
    }

    .right_r {
      margin-right: -0.01rem;
    }

    .left_r {
      margin-left: -0.01rem;
    }

    .avater_img {
      width: 74px;
      height: 74px;
      // border-radius: 30px;
      background: #ffffff;
      border: 4px solid #ffffff;
      border-top-left-radius: 30px;
      border-top-right-radius: 30px;

      img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
      }
    }
  }

  .h_content {
    position: absolute;
    left: 0;
    top: 1.74rem;
    width: 100%;
    height: calc(100vh - 1.74rem);
    background: #ffffff;
    border-radius: 0 0.24rem 0 0;

    .username {
      padding-left: 1rem;
      padding-top: 0.06rem;
      font-size: 0.17rem;
      font-weight: 500;
      color: #303133;

      .level {
        color: rgb(82, 97, 254);
        padding-left: 0.08rem;
      }
    }

    .h_des {
      font-size: 0.12rem;
      font-weight: 500;
      color: #303133;
      padding-left: 0.22rem;
      line-height: 0.3rem;
    }

    .h_btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.2rem 0 0.22rem;

      .left_list {
        display: flex;
      }



      .love,
      .attetion,
      .concern,
      .revise {
        display: flex;
        align-items: center;
        font-size: 0.15rem;
      }

      .concern {
        color: #838383;
        font-size: 0.12rem;
      }

      .attetion {
        padding-left: 0.33rem;
      }

      .love,
      .attetion {
        line-height: 0.21rem;
        font-size: 0.18rem;
        font-weight: bold;
        color: #303133;
        letter-spacing: 1px;

        span:nth-child(1) {
          font-size: 0.12rem;
          font-weight: 500;
          color: #bfc2cc;
          padding-right: 0.02rem;
        }
      }

      .revise {
        width: 0.88rem;
        height: 0.34rem;
        background: #ffffff;
        border-radius: 0.12rem;
        border: 1px solid #f5f7fa;
        font-size: 0.12rem;
        justify-content: center;

        img {
          width: 0.14rem;
          height: 0.14rem;
        }
      }
    }

    .h_item {
      display: flex;
      padding-left: 0.14rem;
      margin-top: 0.28rem;
      margin-bottom: 0.14rem;

      .item {
        width: 0.5rem;
        height: 0.4rem;
        background: #f5f7fa;
        border-radius: 0.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 0.17rem;

        img {
          width: 0.21rem;
          height: 0.21rem;
        }
      }

      .item.isactive {
        width: 0.9rem;
        height: 0.4rem;
        // background: rgba(41, 201, 121, 0.1);
        border-radius: 0.2rem;
        // display: flex;
        // align-items: center;
        // justify-content: center;
        font-size: 0.14rem;
        font-weight: 500;
        color: var(--primary-color);

        img {
          margin-right: .08rem;

        }
      }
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

    .video_flex {
      display: flex;
      flex-direction: column;
      position: relative;

    }

    .zixun {
      height: 0.94rem;

    }

    .info_card {
      width: 100%;

      padding: 0.1rem 0.14rem;
      border-bottom: solid 1px #f2f2f2;

      .info_img {
        width: 1.12rem;
        height: 0.74rem;
        object-fit: cover;
        // margin-right: 0.12rem;
        border-radius: 0.06rem;
        margin-left: 0.12rem;
      }

      .video_cover_img {
        width: 3.47rem;
        height: 1.74rem;
        border-radius: 0.06rem;
        object-fit: cover;
        margin-top: 0.1rem;
      }

      .tie_cover {
        width: 1.1rem;
        height: 1.1rem;
        border-radius: 6px;
        object-fit: cover;
        margin-top: 0.1rem;
        margin: 0.1rem 0.02rem 0;
      }

      .video_icon {
        position: absolute;
        left: 43%;
        top: 60%;

        img {
          width: 0.42rem;
          height: 0.43rem;
        }
      }

      .info_avatar {
        display: flex;
        align-items: center;

        // padding: 0 0.14rem;
        img {
          width: 0.4rem;
          height: 0.4rem;
          border-radius: 50%;

        }

        .nickname {
          font-size: 0.14rem;
          font-weight: 500;
          color: #303133;
          line-height: 0.2rem;
          margin-left: 0.08rem;

          .time {
            font-size: 0.1rem;
            font-weight: 500;
            color: #BFC2CC;
            line-height: 0.14rem;
          }
        }
      }

      .v_ct {
        // padding: 0 0.14rem;
      }

      .v_ct .info_tit {
        font-size: 0.14rem;
        font-weight: 500;
        color: #303133;
        line-height: 0.2rem;
        margin-top: 0.06rem;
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

      .topicLogo {
        padding: 0.02rem 0.1rem;
        background: #FFFFFF;
        border-radius: 0.12rem;
        border: 1px solid rgba(41, 201, 121, 0.15);
        display: flex;
        align-items: center;
        font-size: 0.12rem;
        font-weight: 400;
        color: #29C979;
        margin-top: 0.1rem;

        img {
          width: 0.2rem;
          height: 0.21rem;

        }

        span {
          padding-left: 0.04rem;
        }
      }

      .info_bot {
        padding-bottom: 0.03rem;
        padding-right: 0.04rem;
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
        width: 0.16rem;
        height: 0.18rem;
        margin-right: 0.04rem;
      }

      .info_comment {
        margin-left: auto;
      }

      .info_zan {
        margin-left: 0.24rem;
      }
    }
  }
}
</style>