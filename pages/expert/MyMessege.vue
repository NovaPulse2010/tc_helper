<template>
  <div class="mymessege">
    <NavBar :title="$t('消息')" :type="9" />

    <div class="empty" v-if="message.length == 0">
      <div class="empty_icon">
        <img src="../../assets/img/empty.png" alt />
      </div>
      <div class="text">{{ $t("暂无数据") }}</div>

    </div>
    <template v-for="(item, index) in message" :key="index">
      <router-link to="" v-if="item.messageType == 0">
        <div class="messege_lsit" @click="seeMessage(item)">
          <div class="avater">
            <img :src="item.operatorAvatar" alt />
            <div class="type">
              <img src="../../assets/img/common.png" alt v-if="item.messageType == 0 || item.messageType == 6" />
              <img src="../../assets/img/dianzan.png" alt v-else />
            </div>
          </div>
          <div class="meseege_item_content">
            <div class="username">
              <div>{{ item.operatorName }}</div>
              <div class="tips" v-if="!item.status"></div>
            </div>
            <div class="chat_info">
              <span v-if="item.messageType == 5 || item.messageType == 6">{{ item.commentContent }}</span>
              <span>{{ item.title }}</span>
            </div>
            <div class="chat_time">
              <span>{{ releaseTime[index] }}</span>
              <span v-if="item.messageType == 5">{{ $t("评论了你") }}</span>
              <span v-if="item.messageType == 6">{{ $t("回复了你的评论") }}</span>
            </div>
            <div class="comment_info">
              <span class="huif" v-if="item.messageType == 6">{{ $t("回复") }}</span>

              <img :src="item.imageUrl" alt
                v-if="item.imageUrl != null && item.messageType != 0 && item.messageType != 5 && item.messageType != 6" />
              <div class="video" v-if="item.messageType == 3">
                <img src="../../assets/img/video.png" alt />
              </div>
              <div class="info">
                <span>{{ item.messageContent }}</span>
              </div>
            </div>
          </div>
          <div class="border"></div>
        </div>
      </router-link>
      <router-link :to="`/news?${tagUrl[index]}`" v-else>
        <div class="messege_lsit" @click="seeMessage(item)">
          <div class="avater">
            <img :src="item.operatorAvatar" alt />
            <div class="type">
              <img src="../../assets/img/common.png" alt v-if="item.messageType == 0 || item.messageType == 6" />
              <img src="../../assets/img/dianzan.png" alt v-else />
            </div>
          </div>
          <div class="meseege_item_content">
            <div class="username">
              <div>{{ item.operatorName }}</div>
              <div class="tips" v-if="!item.status"></div>
            </div>
            <div class="chat_info">
              <span v-if="item.messageType == 5 || item.messageType == 6">{{ item.commentContent }}</span>
              <span>{{ item.title }}</span>
            </div>
            <div class="chat_time">
              <span>{{ releaseTime[index] }}</span>
              <span v-if="item.messageType == 5">{{ $t("评论了你") }}</span>
              <span v-if="item.messageType == 6">{{ $t("回复了你的评论") }}</span>
            </div>
            <div class="comment_info">
              <span class="huif" v-if="item.messageType == 6">{{ $t("回复") }}</span>

              <img :src="item.imageUrl" alt
                v-if="item.imageUrl != null && item.messageType != 0 && item.messageType != 5 && item.messageType != 6" />
              <div class="video" v-if="item.messageType == 3">
                <img src="../../assets/img/video.png" alt />
              </div>
              <div class="info">
                <span>{{ item.messageContent }}</span>
              </div>
            </div>
          </div>
          <div class="border"></div>
        </div>
      </router-link>
    </template>
  </div>
</template>
<script lang="ts" setup>
import useRequest from "~/composables/useRequest";

const releaseTime = ref([]);
const message = ref([]);
const tagUrl = ref([])
const { t } = useI18n();

const init = async () => {
  const { result, status } = await useRequest.get("/java/usermsg/msgList", {
    pageIndex: 0
  });

  if (status === "success") {
    message.value = result;
    message.value.forEach(item => {
      const res = timeago(item.releaseTime);
      releaseTime.value.push(res);
    });
    result.forEach(item => {
      if (item.url) {
        var str = item.url;
        var index = str.lastIndexOf('?');
        var res = str.substring(index + 1, str.length);
        tagUrl.value.push(res)
      }
    });
  }
};
const seeMessage = async (id: any) => {
  // window.location.href = id.url;
  console.log(id);
  const { result, status } = await useRequest.get(`/java/usermsg/messageStatus`, {
    messageid: id.messageid
  })
  console.log(result);

  if (status == 'success') {
    console.log(result);
  }

};

const timeago = (dateTimeStamp: any) => {
  //dateTimeStamp是一个时间毫秒，注意时间戳是秒的形式，在这个毫秒的基础上除以1000，就是十位数的时间戳。13位数的都是时间毫秒。
  const minute = 1000 * 60; //把分，时，天，周，半个月，一个月用毫秒表示
  const hour = minute * 60;
  const day = hour * 24;
  const week = day * 7;
  const halfamonth = day * 15;
  const month = day * 30;
  const now = new Date().getTime(); //获取当前时间毫秒
  const diffValue = now - dateTimeStamp; //时间差

  if (diffValue < 0) {
    return;
  }
  const minC = diffValue / minute; //计算时间差的分，时，天，周，月
  const hourC = diffValue / hour;
  const dayC = diffValue / day;
  const weekC = diffValue / week;
  const monthC = diffValue / month;
  var result;
  if (monthC >= 1 && monthC < 4) {
    result = " " + parseInt(monthC) + t("月前");
  } else if (weekC >= 1 && weekC < 4) {
    result = " " + parseInt(weekC) + t("周前");
  } else if (dayC >= 1 && dayC < 7) {
    result = " " + parseInt(dayC) + t("天前");
  } else if (hourC >= 1 && hourC < 24) {
    result = " " + parseInt(hourC) + t("小时前");
  } else if (minC >= 1 && minC < 60) {
    result = " " + parseInt(minC) + t("分钟前");
  } else if (diffValue >= 0 && diffValue <= minute) {
    result = t("刚刚");
  } else {
    var datetime = new Date();
    datetime.setTime(dateTimeStamp);
    var Nyear = datetime.getFullYear();
    var Nmonth =
      datetime.getMonth() + 1 < 10
        ? "0" + (datetime.getMonth() + 1)
        : datetime.getMonth() + 1;
    var Ndate =
      datetime.getDate() < 10 ? "0" + datetime.getDate() : datetime.getDate();
    var Nhour =
      datetime.getHours() < 10
        ? "0" + datetime.getHours()
        : datetime.getHours();
    var Nminute =
      datetime.getMinutes() < 10
        ? "0" + datetime.getMinutes()
        : datetime.getMinutes();
    var Nsecond =
      datetime.getSeconds() < 10
        ? "0" + datetime.getSeconds()
        : datetime.getSeconds();
    result = Nyear + "-" + Nmonth + "-" + Ndate;
  }
  return result;
};

init();
</script>
<style lang="less" scoped>
.mymessege {
  font-size: 0.16rem;
  padding-bottom: 0.43rem;

  .messege_lsit {
    display: flex;
    padding: 0 0.14rem;
    position: relative;
    margin-top: 0.11rem;
  }

  .avater {
    position: relative;
    width: 0.4rem;
    height: 0.4rem;

    >img {
      width: 0.4rem;
      height: 0.4rem;
      border-radius: 50%;
    }

    .type {
      position: absolute;
      right: 0;
      bottom: 0;

      img {
        width: 0.2rem;
        height: 0.2rem;
        border-radius: 50%;
      }
    }
  }

  .meseege_item_content {
    margin-left: 0.06rem;
    height: 100%;
    padding-bottom: 0.13rem;

    .username {
      display: flex;
      justify-content: space-between;
      color: var(--van-nav-bar-title-text-color);
      font-weight: var(--van-font-bold);
      font-size: var(--van-nav-bar-title-font-size);
      padding-bottom: 0.06rem;

      .tips {
        width: 6px;
        height: 6px;
        background: #e61537;
        border-radius: 50%;
        margin-top: 0.1rem;
      }
    }

    .chat_info {
      font-size: 0.15rem;
      font-weight: 500;
      color: var(--van-nav-bar-title-text-color);
      line-height: 20px;
      padding-bottom: 0.06rem;
    }

    .chat_time {
      font-size: 0.12rem;
      font-family: PingFang-SC-Medium, PingFang-SC;
      font-weight: 500;
      color: #bfc2cc;
      line-height: 17px;
      padding-bottom: 0.1rem;
    }

    .comment_info {
      width: 3.01rem;
      height: 0.64rem;
      background: #f5f7fa;
      border-radius: 0.04rem;
      padding: 0.1rem 0.11rem;
      display: flex;
      position: relative;
      color: #303133;

      .huif {
        font-size: 14px;
        font-family: PingFang-SC-Medium, PingFang-SC;
        font-weight: 500;
        color: #bfc2cc;
        line-height: 20px;
        padding-right: 0.12rem;
      }

      img {
        width: 0.6rem;
        height: 0.4rem;
        border-radius: 0.03rem;
        margin-right: 0.08rem;
      }

      .video {
        position: absolute;
        left: 10%;
        top: 36%;

        img {
          width: 0.2rem;
          height: 0.2rem;
        }
      }

      .info {
        // margin: 0.1rem 0.11rem;
        overflow: hidden;
        text-overflow: ellipsis;
        word-break: break-all;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        font-size: 0.14rem;
        font-family: PingFang-SC-Medium, PingFang-SC;
        font-weight: 500;
        color: #303133;
        line-height: 20px;
      }
    }
  }

  .border {
    width: 347px;
    height: 1px;
    background: #e2e6e9;
    //   margin: auto;
    position: absolute;
    bottom: 0;
    left: 50%;
    right: 50%;
    transform: translate(-50%);
  }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-top: 0.8rem;
    font-size: 0.14rem;
    font-weight: 500;
    // opacity: 0.35;

    img {
      width: 1.32rem;
      height: 1.07rem;
    }

    .text {
      margin-top: 0.18rem;
    }
  }
}
</style>