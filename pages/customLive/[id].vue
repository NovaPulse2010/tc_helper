<template>
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />
  <div class="container" v-else>
    <van-nav-bar fixed placeholder class="nav" :title="titleBar" :border="false" :z-index="99"
      @click-left="handleBackClick">
      <template #left>
        <img src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png" alt="" class="nav_left">
      </template>
    </van-nav-bar>

    <div style="height:2.19rem">
      <!-- 预告倒计时 -->
      <div v-if="detail.isReservation" class="custom_live_time">
        <img class="bg" :src="detail.cover" alt="" srcset="" />
        <van-count-down :time="detail.timeLeft" class="flex-center time">
          <template #default="timeData">
            <span class="block">{{ timeData.days }}</span>
            <span class="colon">DD</span>
            <span class="block">{{ timeData.hours }}</span>
            <span class="colon">HH</span>
            <span class="block">{{ timeData.minutes }}</span>
            <span class="colon">mm</span>
            <span class="block">{{ timeData.seconds }}</span>
            <span class="colon">ss</span>
          </template>
        </van-count-down>
      </div>
      <div v-else style="height:2.19rem">
        <!-- 登录才能看直播 -->
        <NuxtLink v-if="viewStyle.viewStyle === 0 && !token" class="video_box flex flex-col justify-center" to="/login">
          <img class="noLive" src="https://img.pandascore.live/static/login_ply_img.png">
          <div class="title">{{ $t('登录观看这场比赛') }}</div>
          <div class="ply">{{ $t('登录') }}</div>
        </NuxtLink>
        <!-- 付费才能看直播 -->
        <div class="video_box" v-else-if="viewStyle.viewStyle === 3 && !detail.hasPay">
          <div class="anchor_glod_con">
            <span class="llk"></span>
            <div class="flex-y-center anchor_card_cover_text">
              <img src="https://img.pandascore.live/static/suo.png" alt="">
              <div>{{ detail.userName }}</div>
            </div>
            <div class="anchor_glod" @click="handleGold">{{ viewStyle.gold }}{{ $t('金币解锁') }}</div>
          </div>
        </div>
        <Xgplayer v-else-if="detail.liveUrl" :url="detail.liveUrl" />
      </div>

    </div>

    <!-- 主播送礼 -->
    <div class="gift_con_conent">
      <div class="flex-y-center flex-x-between">
        <div class="user_avatar flex-y-center">
          <img :src="detail.userAvatar">
          <span>{{ detail.userName }}</span>
        </div>
        <div class="gift_btn_con flex">
          <div class="gift_btn flex-center" @click="copyText(windowUrl)">
            <img src="https://img.pandascore.live/default/170182929601483004.jpg" alt="">
            <span>{{ $t('分享') }}</span>
          </div>
          <div class="gift_btn flex-center" @click="followUser">
            <img v-if="detail.isAttention != true" src="https://img.pandascore.live/default/170182966533104967.jpg" alt="">
            <span>
              {{ detail.isAttention == true ? $t('已关注') : $t('关注') }}
            </span>
          </div>
          <div class="gift_btn gift_btn2 flex-center" @click="giftPanelShow">
            <img src="https://img.pandascore.live/default/170182969296002747.jpg" alt="">
            <span>{{ $t('送礼') }}</span>
          </div>
        </div>
      </div>
      <div class="gift_conent flex flex-x-between" @click="isAnchor = true">
        <div class="gift_text text_over">{{ detail.brief }}</div>
        <div class="gift_moent flex flex-center">
          <span>{{ $t('更多') }}</span>
          <img src="https://img.pandascore.live/default/171506435386317677.jpg" alt="" srcset="">
        </div>
      </div>
    </div>
    <!-- 送礼物 -->
    <div class="gift_con_panel" v-if="giftShow">
      <div class="bg" @click="giftShow = false"></div>
      <div class="gift_bottom">
        <div class="box_3 flex-x-between flex-y-center">
          <div class="image-text_31 flex-y-center">
            <img class="thumbnail_6" referrerpolicy="no-referrer"
              src="https://img.pandascore.live/default/170183049156671017.jpg" />
            <span class="text-group_5">{{ $t('我的金币：') }}{{ userGoldInfo }}</span>
          </div>

        </div>
        <div class="gift_list_con">
          <div class="gift_list flex">
            <div :class="giftIndex == index ? 'on' : ''" class="gift_item flex-col flex-center"
              @click="clickGift(item, index)" v-for="(item, index) in giftList" :key="index">
              <img class="gift_img" :src="item.imgUrl" alt="">

              <template v-if="giftIndex != index">
                <span class="gift_name">
                  {{ item.name }}
                </span>
                <span class="gift_gold">
                  {{ item.gold }}{{ $t('金币') }}
                </span>
              </template>

              <template v-if="giftIndex == index">
                <div class="gift_gold2">
                  {{ item.gold }}{{ $t('金币') }}
                </div>
                <div class="gift_btn flex-center" @click.stop="giveGift(item)">
                  {{ $t('赠送') }}
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
    <van-tabs v-model:active="current" sticky color="#000" title-inactive-color="#999" shrink line-width="18"
      line-height="4">
      <van-tab :title="item.title" v-for="(item, index) in menuList" :key="index">
        <div :class="current == 1 ? 'anchorRoom_box anchorRoom_box_bottom' : 'anchorRoom_box'"
          v-if="detail.anchorRoom && (current == 0 || current == 1) && !liveId">
          <nuxt-link class="anchorRoom" v-for="(items, indexs) in detail.anchorRoom" :key="indexs"
            :to="`/detail/${detail.matchId}?game_id=${detail.gameId}&liveId=${items.liveId}&liveType=2`"
            target="_blank">
            <img class="anchor" :src="items.userAvatar" alt="" srcset="">
            <div class="anchor_left">
              <div class="name text_over">{{ items.userName }}</div>
              <div class="rem">
                <img src="https://img.pandascore.live/default/170374525000326607.jpg" alt="" srcset="" />{{
                  items.popularity }}
              </div>
            </div>
          </nuxt-link>
        </div>

        <iframe v-if="item.type == 1" @load="iframeLoaded" :src="item.url" :key="item.url" :height="stickyTop"
          width="100%" frameborder="0"></iframe>
        <div class="chatRoom flex-col" v-else-if="item.type === 'chat'">
          <!-- 广告 -->
          <div class="advertisement">
            <img src="https://img.pandascore.live/static/l28wYMfv_pNvWFvRrIr97_24_24.png" alt="" srcset="" />
            <span v-html="parseLinks(chatInfo.notice)"></span>
          </div>
          <div class="chatList" id="chatList" ref="scrollDom" @scroll="handleScroll">
            <!-- 链接 -->
            <div class="welcome">
              <div class="welcome_title">
                <img src="https://img.pandascore.live/static/RG3_v-YsLj0NcMgek3-5F_24_24.png" alt="" srcset="" />
                <p v-html="parseLinks(chatInfo.welcome)"></p>
              </div>
              {{ wsChat.status }}
              <div class="connecting">{{ $t('房间连接中…') }}</div>
              <div class="connection-successful" v-if="wsChat.status === 'OPEN'">{{ $t('房间连接成功！') }}</div>
            </div>
            <div class="chatItem" v-for="(item, index) in chatList" :key="index">
              <div @click="openReportBtn(item)">
                <!-- 等级 -->
                <span v-if="item.hasAnchorMe">
                  <img class="level-img" src="https://img.pandascore.live/static/anchor2x.png" alt="" />
                </span>
                <span v-else-if="item.hasFictitious">
                  <img class="level-img" src="https://img.pandascore.live/static/admin2x.png" alt="" />
                </span>
                <span v-else>
                  <span v-if="item.level == 1">
                    <img class="level-img"
                      src="https://img.pandascore.live/images/dc41b120-a883-4e7d-9c3a-a48782e7d1b7_110_46.png" alt="" />
                  </span>
                  <span v-if="item.level == 2">
                    <img class="level-img"
                      src="https://img.pandascore.live/images/756138b8-aa86-49f5-b566-fa3fc335d140_110_46.png" alt="" />
                  </span>
                  <span v-if="item.level == 3">
                    <img class="level-img"
                      src="https://img.pandascore.live/images/925dc0b5-29d0-4167-8c72-2b0e1451706d_110_46.png" alt="" />
                  </span>
                  <span v-if="item.level == 4">
                    <img class="level-img"
                      src="https://img.pandascore.live/images/5cfeff8d-fbfc-4afc-b89a-48206a800788_110_46.png" alt="" />
                  </span>
                  <span v-if="item.level == 5">
                    <img class="level-img"
                      src="https://img.pandascore.live/images/ff8a3ee9-504c-4f4e-ba52-9b39ba1624a8_110_46.png" alt="" />
                  </span>
                  <span v-if="item.level == 6">
                    <img class="level-img" src="https://img.pandascore.live/images/vip6.png" alt="" />
                  </span>
                  <span v-if="item.level == 7">
                    <img class="level-img" src="https://img.pandascore.live/images/vip7.png" alt="" />
                  </span>
                  <span v-if="item.level == 8">
                    <img class="level-img" src="https://img.pandascore.live/images/vip8.png" alt="" />
                  </span>
                  <span v-if="item.level == 9">
                    <img class="level-img" src="https://img.pandascore.live/images/vip9.png" alt="" />
                  </span>
                  <span v-if="item.level == 10">
                    <img class="level-img" src="https://img.pandascore.live/images/vip10.png" alt="" />
                  </span>
                </span>
                <span class="vip" v-if="item.is_vip">
                  <img class="level-img"
                    src="https://img.pandascore.live/images/2ab7ce4f-38ca-477d-a5d8-ca80c1d91814_32_32.png" alt="" />
                </span>

                <span class="chatName" :class="item.level >= 1 ? 'chatName_level_1' : 'chatName_level_2'">{{
                  item.user_name
                }}</span> :
                <span :class="item.level >= 6 ? 'chatContent chatContent-color' : 'chatContent'"
                  v-html="parseLinks(item.content)"></span>
              </div>


              <!-- 大哥进入 -->
              <div v-if="false">
                <!-- 等级 -->
                <span v-if="item.level == 1" class="level-img">
                  <img src="https://img.pandascore.live/images/dc41b120-a883-4e7d-9c3a-a48782e7d1b7_110_46.png" alt="" />
                </span>
                <span v-if="item.level == 2" class="level-img">
                  <img src="https://img.pandascore.live/images/756138b8-aa86-49f5-b566-fa3fc335d140_110_46.png" alt="" />
                </span>
                <span v-if="item.level == 3" class="level-img">
                  <img src="https://img.pandascore.live/images/925dc0b5-29d0-4167-8c72-2b0e1451706d_110_46.png" alt="" />
                </span>
                <span v-if="item.level == 4" class="level-img">
                  <img src="https://img.pandascore.live/images/5cfeff8d-fbfc-4afc-b89a-48206a800788_110_46.png" alt="" />
                </span>
                <span v-if="item.level == 5" class="level-img">
                  <img src="https://img.pandascore.live/images/ff8a3ee9-504c-4f4e-ba52-9b39ba1624a8_110_46.png" alt="" />
                </span>

                <span class="vip" v-if="item.is_vip">
                  <img src="https://img.pandascore.live/images/2ab7ce4f-38ca-477d-a5d8-ca80c1d91814_32_32.png" alt="" />
                </span>
                <span class="chatName">{{ item.user_name }}</span>
                <span class="chatContent-left">{{ $t('来了') }}</span>
              </div>
            </div>
            <div class="reconnect-room" v-if="!network">{{ $t('房间断开链接') }}</div>
            <div class="reconnect-room" v-if="!network">{{ $t('正在尝试重连…') }}</div>
            <!-- <div class="reconnect-room" v-if="networkOne">房间链接成功！</div> -->
          </div>

          <!-- 举报 -->
          <div class="report-con" v-if="reportShow" @click="reportShow = false">
            <div class="report-box">
              <div class="report-radius">
                <div class="report-name">{{ reportList.user_name }}</div>
                <div class="report-text" @click="reportBtn">{{ $t('举报消息内容') }}</div>
                <div class="report-nick" @click="reportBtn">{{ $t('举报昵称') }}</div>
                <div class="report-text" @click="reportDetele"
                  v-if="token && (detail.hasAnchorMe || detail.hasFictitious)">
                  {{
                    $t('删除') }}</div>
              </div>
              <div class="report-close" @click="reportShow = false">{{ $t('取消') }}</div>
            </div>
          </div>

          <van-popup round v-model:show="focus" position="bottom" safe-area-inset-bottom @close="" :overlay="false">
            <div class="send flex-x-between">
              <van-field v-model="content" id="text" rows="1" ref="textarea" autofocus autosize type="textarea"
                class="send_area" :placeholder="$t('我也来说两句…')" />
              <div class="send_btn flex-center" :class="{ active: content }" @mousedown="handleSendMessage">
                {{ $t('发送') }}
              </div>
            </div>
          </van-popup>
          <div class="send-box" ref="sendBox">
            <img class="quick-send" @click="openQuick"
              :src="lang == 'zh_CN' ? 'https://img.pandascore.live/images/b0af4c53-95c8-45a2-95e1-6abe273ea222_122_76.png' : 'https://img.pandascore.live/static/kuaijiefayan.png'"
              alt="" />
            <div ref="send" id="send" class="send_box flex-y-center" @click="focus = true" v-if="!focus">
              <img style="width:0.13rem;margin-right:0.04rem"
                src="https://img.pandascore.live/images/49034759-3099-4f55-bb12-e04fd6441ae1_26_28.png" alt="" />
              <span>{{ $t('我也来说两句…') }}</span>
            </div>
          </div>
          <van-popup v-model:show="quickPop" round position="bottom" :style="{ padding: '.12rem' }">
            <div class="quick-tit">
              <div>
                <img class="quick-tit-icon"
                  :src="lang == 'zh_CN' ? 'https://img.pandascore.live/images/75c9ef8d-0733-4dc3-9b39-acd61446efbc_58_36.png' : 'https://img.pandascore.live/static/kuaijiefayan.png'"
                  alt="" />
                <span>{{ $t('快捷发言') }}</span>
              </div>
              <div @click="quickPop = false">
                <img class="quick-tit-down"
                  src="https://img.pandascore.live/images/d246e562-605a-46b8-9122-9f7709096f11_40_40.png" alt="" />
              </div>
            </div>
            <div class="quick-phrase">
              <span v-for="(item, index) in quickList" :key="index" @click="pushTxt(item)">{{ item }}</span>
            </div>
          </van-popup>


          <div class="message-fix" v-if="!network">
            <div class="reconnect">{{ $t('正在重连…') }}</div>
          </div>

          <div class="message-fix" v-if="isMessage">
            <div class="message-bottom" @click="messageBottom">{{ $t('底部有新消息') }}</div>
          </div>

        </div>
      </van-tab>
    </van-tabs>
    <!-- 圆角弹窗（底部） -->
    <van-popup v-model:show="showBottom" round position="bottom"
      :style="{ maxHeight: '40%', padding: '.24rem .25rem' }">
      <div :class="detail.liveUrlFlv == item.liveUrlFlv ? 'high_definition high_definition_active' : 'high_definition'"
        v-for="(item, index) in detail.liveUrls" :key="index" @click="highDefinition(item)">
        <div class="definition">{{ item.language }}</div>
      </div>
    </van-popup>

    <!-- 观看 -->
    <van-popup v-model:show="isWatch" round position="bottom" :style="{ maxHeight: '40%', padding: '.24rem .25rem' }">
      <NuxtLink class="high_definition" :to="`/detail/${match_id}?game_id=${game_id}&liveType=${liveType}`">
        <div class="definition">{{ $t('去其他信号源观看') }}</div>
      </NuxtLink>
    </van-popup>

    <!-- 主播送礼弹框 -->
    <van-popup v-model:show="isAnchor" round :style="{ minWidth: '90%', padding: '.24rem .18rem' }">
      <div class="anchor">
        <div class="flex-x-between">
          <div class="userAvatar flex">
            <img alt="" :src="detail.userAvatar">
            <div class="userName">
              <div>{{ detail.userName }}</div>
              <div class="userBrief">{{ detail.userBrief }}</div>
            </div>
          </div>
          <div :class="detail.isAttention ? 'follow flex-center follow_no' : 'follow flex-center'" @click="followUser">
            <img src="https://img.pandascore.live/default/171506634956512828.jpg" alt="">
            {{ detail.isAttention ? $t('已关注') : $t('关注') }}
          </div>
        </div>
        <div class="title" v-html="parseLinks(detail.brief)"></div>
        <div class="scrolling_text" v-html="detail.detailIntroduce"></div>
        <div class="flex-wrap flex anchor_img ">
          <img v-for="(item, index) in detail.introduceImages" :key="index" alt="" :src="item">
        </div>
      </div>
    </van-popup>
    <!-- 主播已切换直播内容 -->
    <van-popup v-model:show="isAnchorContent" round :style="{ padding: '.12rem .25rem' }"
      :close-on-click-overlay="false">
      <div class="anchor_switched">
        <img src="https://img.pandascore.live/static/streaming_graphics.png" alt="" srcset="" />
        <div class="anchor_switched_conent">{{ $t('主播已切换直播内容') }}</div>
        <NuxtLink :to="`/customLive/${anchorContentObj.liveId}`" v-if="anchorContentObj.live === 2" target="_blank">
          <div class="anchor_btn">{{ $t('去主播直播间') }}</div>
        </NuxtLink>
        <NuxtLink target="_blank"
          :to="`/detail/${anchorContentObj.chatroom_id}?game_id=${anchorContentObj.game_id}&liveType=2&liveId=${anchorContentObj.liveId}`"
          v-else>
          <div class="anchor_btn">{{ $t('去主播直播间') }}</div>
        </NuxtLink>
        <!-- <NuxtLink :to="`/detail/${anchorContentObj.chatroom_id}?game_id=${anchorContentObj.game_id}&liveType=1`"
          target="_blank">
          <div class="anchor_btn anchor_btn_bg">{{ $t('继续观看比赛')}}</div>
        </NuxtLink> -->
      </div>
    </van-popup>
    <div class="close_anchor" v-if="isAnchor" @click="isAnchor = false">
      <img src="https://img.pandascore.live/default/171507360157988524.jpg" />
    </div>

    <div ref="sticky"></div>
  </div>
</template>
<script lang="ts" setup>
const { t } = useI18n();
import { useWebSocket } from '@vueuse/core'
import { useRect, useWindowSize } from "@vant/use";
const dayjs = useDayjs();
const sticky = ref() as any;
const stickyTop = ref(0);
const heightLock = ref(true);
const route = useRoute();
const router = useRouter();
const loading = ref(true);
const detail = ref({}) as any;
const game_id = ref(0);
const match_id = ref(0);
const liveId = ref(route.params.id);
const liveType = ref(Number(route.query.liveType) || 1); //1，视频直播，2，主播直播
const current = ref(0);
const token = useCookie("token");
const menuList = ref([{
  title: t("聊天室"),
  type: 'chat',
}]) as any;
const userInfo = (useCookie("userInfo") as any) || {};
const ios = ref();
const android = ref();
const giftShow = ref(false);
const windowUrl = ref("");
const giftList = ref([]) as any;
const giftIndex = ref(0);
const userGoldInfo = ref(0);
const showBottom = ref(false);
const isWatch = ref(false); // 直播菜单
const isAnchorContent = ref(false);
const anchorContentObj = ref({}) as any;
const chatList = ref([]) as any //聊天室消息
const scrollDom = ref(null) as any
const reportList = ref({}) as any
const reportShow = ref(false)
const network = ref(true)
const focus = ref(false)
const quickPop = ref(false)
const content = ref('')
const lang = useCookie("lang")
const isAnchor = ref(false)
const isMessage = ref(false)
const quickList = ref([
  t("66666"),
  t("牛哇牛哇！"),
  t("这波我服~"),
  t("一如既往的稳定"),
  t("打call打call！！"),
  t("兄弟们把🐂🍺打在公屏上"),
  t("勇敢牛牛，不怕困难"),
  t("必拿下！")
])

const config = useRuntimeConfig();
const titleBar = ref('')


const wsChat = ref({}) as any
wsChat.value = useWebSocket(`${config.public.NUXT_JAVA_Chat}/chat?chatroomId=${match_id.value}&gameId=${game_id.value}&token=${token.value || ''}&liveId=${liveId.value || 0}&Lan=${lang.value}`, {
  heartbeat: {
    message: JSON.stringify({
      op_type: 9
    }),
    interval: 10000,
    pongTimeout: 10000,
  },
  onConnected: () => {
    console.log('<======chat连接成功======>')
  },
  onMessage: (ws, event) => {
    const { data, channel } = JSON.parse(event.data);
    // live：直播方式：1：比赛直播；2::自定义标签 (去主播直播间)
    // 主播已切换直播内容
    if (channel === 'ANCHOR' && config.public.NUXT_TITLE == '熊猫比分') {
      isAnchorContent.value = true;
      anchorContentObj.value = data;
    }
    if (!data) return;
    // 聊天消息
    if (channel === 'CHATROOM') {
      switch (data.code) {
        case 10001:
          showToast(t("请登录"));
          router.push("/login");
          break;
        case 10003:
          showToast(t("你已被禁言"));
          break;
        case 10004:
          showToast(t("内容不合规"));
          break;
        case 10005:
          showToast(t("你已被禁言~"));
          break;
        case 10007:
          showToast(t("等级太低"));
          break;
        default:
          if (data.content) {
            chatList.value.push(data);

            const container = scrollDom.value[0];
            const isAtBottom = container.scrollHeight - container.scrollTop === container.clientHeight;
            if (!isAtBottom && !content.value) {
              isMessage.value = true;
            } else {
              content.value = '';
              focus.value = false;
              nextTick(() => {
                scrollDom.value[0].scrollTop = scrollDom.value[0].scrollHeight;
              })
            }
          }
          break;
      }
    }
    // 礼物返回码
    if (channel === 'REQUEST_GIFT') {
      switch (data) {
        case 8001:
          showToast(t("金币不足"));
          break;
        case 8002:
          showToast(t("没有该直播"));
          break;
        case 8003:
          showToast(t("服务器错误"));
          break;
        case 10006:
          showToast(t("送礼成功"));
          break;
        default:
          break;
      }
    }
  }
})

// 聊天室发送消息
const handleSendMessage = () => {

  if (!content.value) return false;
  if (!token.value) navigateTo('/login')
  const params = JSON.stringify({
    content: content.value,
    type: 1
  });
  wsChat.value.send(params);


}
// 换成链接
const parseLinks = (text: any) => {
  if (!text) return
  const regex = /((www\.|http[s]?:\/\/)[^\s]+)/g; // 匹配以www、http或https开头的链接的正则表达式
  return text.replace(regex, (match: any) => {
    let url = match.startsWith("www") ? `http://${match}` : match; // 如果链接以www开头，则在前面加上"http://"
    return `<a href="${url}" style="color: #3270E7" target="_blank">${match}</a>`; // 用链接标签替换匹配到的链接
  });
}


onMounted(() => {
  var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  var MAC = /macintosh|mac os x/i.test(navigator.userAgent) && !window.MSStream;
  windowUrl.value = window.location.href;
  // 父页面接收消息
  window.addEventListener("message", event => {
    if (event.data === '未登录') {
      router.push("/login");
    }
  })
  if (!iOS && !MAC) {
    // Android 设备
    android.value = true;
  } else {
    ios.value = true;
  }

  setTimeout(() => {
    nextTick(() => {
      if (scrollDom.value?.length > 0) {
        scrollDom.value[0].scrollTop = scrollDom.value[0].scrollHeight
      }
    });
  }, 100);

});
const handleScroll = (e: any) => {
  const container = scrollDom.value[0];
  if (!container) return;
  const isAtBottom = container.scrollHeight - container.scrollTop === container.clientHeight;
  if (isAtBottom) {
    isMessage.value = false;
    // 这里可以触发加载更多数据或其他逻辑
  }
}

const init = async () => {
  const { result, status } = await useRequest.post(`/java/anchorDetail?liveId=${liveId.value}`, {});
  loading.value = false;
  if (status === "success") {
    useHead({
      title: result.title
    });
    titleBar.value = result.title;
    detail.value = result;
    // 获取当前时
    const moment = dayjs().format('YYYY-MM-DD HH:mm:ss');
    const deadline = dayjs.unix(detail.value.reservationTime); // 将10位时间戳转换为 moment 对象
    const timeLeft = deadline.diff(moment); // 计算剩余时间
    detail.value.timeLeft = timeLeft;
    if (token.value) {
      userGold();
    }
  }
};
const chatInfo = ref({}) as any
const getRoom = async () => {
  const { result, status } = await useRequest.get(`/java/app/getProclamation`, {});
  if (status === "success") {
    chatInfo.value = result
  }
};

// 获得用户金币
const userGold = async () => {
  const { result, status } = await useRequest.get(`/java/user/userGold`);
  if (status === "success") {
    userGoldInfo.value = result;
  }
};
// 复制
const copyText = (text: any) => {
  var input = document.createElement("input"); // js创建一个input输入框
  input.value = text; // 将需要复制的文本赋值到创建的input输入框中
  document.body.appendChild(input); // 将输入框暂时创建到实例里面
  input.select(); // 选中输入框中的内容
  document.execCommand("Copy"); // 执行复制操作
  document.body.removeChild(input); // 最后删除实例中临时创建的input输入框，完成复制操作
  showToast(t("复制成功！"));
};
// 关注主播
const followUser = async () => {
  if (!token.value) {
    showToast(t("请先登录, 再进行操作"));
    router.push("/login");
  } else {
    const { status } = await useRequest.get(`/java/user/followUser`, {
      isFollow: !detail.value.isAttention,
      userId: detail.value.userId,
    });
    if (status === "success") {
      showToast(!detail.value.isAttention ? t("关注成功！") : t('取消关注成功！'));
      init();
    }
  }

};

// 显示礼物列表
const giftPanelShow = () => {
  giftShow.value = true;
};
// 礼物列表
const getGiftList = async () => {
  const { result, status } = await useRequest.get(`/java/gift`);
  if (status === "success") {
    giftList.value = result;
  }
};
// 切换礼物
const clickGift = async (item: any, index: any) => {
  giftIndex.value = index;
};
// 聊天室滑动底部
const messageBottom = () => {
  scrollDom.value[0].scrollTop = scrollDom.value[0].scrollHeight;
  isMessage.value = false;
}
// 赠送
const giveGift = (item: any) => {
  if (!token.value) navigateTo('/login')

  let params = JSON.stringify({ type: 2, giftId: item.id });
  if (wsChat.value.status === "OPEN") {
    wsChat.value.send(params)
    userGold()
  } else {
    var timestamp = new Date().getTime();
    var startTime = dayjs.unix(detail.value.startTime).valueOf();
    var _time = startTime - timestamp;
    // 比赛开始一小时内连接聊天室
    if (_time > 3600000) {
      showToast(t("聊天室未开放~"));
    } else {
      showToast(t("聊天室正在连接中，请稍后再操作。"));
    }
  }
};

const iframeLoaded = () => {
  if (heightLock.value) {
    const { height } = useWindowSize();
    const rect = useRect(sticky);
    stickyTop.value = height.value - (rect.top - 15);
    heightLock.value = false;
  }
};

const highDefinition = (item: any) => {
  showLive.value = true;
  detail.value.liveUrl = item.liveUrl;
  detail.value.liveUrlFlv = item.liveUrlFlv;
  showBottom.value = false;
}
const decimalToBinaryArray = (decimal: any) => {
  // 将十进制数转换为二进制字符串
  let binaryString = decimal.toString(2);
  // 创建一个长度为6的数组
  let binaryArray = new Array(6).fill(0);
  // 将二进制字符串转换为数组
  for (let i = 0; i < binaryString.length; i++) {
    binaryArray[6 - binaryString.length + i] = parseInt(binaryString[i]);
  }
  // 翻转数组
  binaryArray.reverse();
  return binaryArray[1];
}

onBeforeRouteLeave(() => {
  clearInterval(intervalId.value);
})
const handleBackClick = () => {
  // 取消定时器
  clearInterval(intervalId.value);
  if (liveId.value && Number(liveId.value) != 0) {
    if (history.state.back) {
      history.back()
    } else {
      router.replace('/');
    }
    return
  }

};

// const getSEOConfig = async () => {
//   const { result, status } = await useRequest.get(
//     `/java/system/config`
//   );
//   if (status === "success") {
//     if (result.enableChat) {
//       const obj = {
//         title: t("主播私聊"),
//         url: `https://m.pandascore.live/salesmartly?url=${result.chatUrl}`,
//         type: 1,
//       }
//       menuList.value.push(obj)
//     }
//   }
// };
const intervalId = ref()

const reportDetele = async () => {
  const { result, status } = await useRequest.get("/java/chatroom/delete", {
    gameId: reportList.value.id
  });
  if (status === "success") {
    handleChat();
  }
}
const reportBtn = () => {
  showToast(t("已收到举报，我们会尽快处理"));
}
const openQuick = () => {
  if (!token.value) {
    navigateTo('/login')
  } else {
    quickPop.value = !quickPop.value;
  }
}

const openReportBtn = (item: any) => {
  reportShow.value = true;
  reportList.value = item;
}


const pushTxt = (item: any) => {
  content.value = item
  quickPop.value = false
  handleSendMessage()
}

const handleChat = async () => {
  const { result, status } = await useRequest.get("/java/chatroom/v2/list", {
    matchId: match_id.value,
    gameId: game_id.value,
    liveId: liveId.value
  });
  if (status === "success") {
    console.log(result)
    chatList.value = result;
  }
}
const viewStyle = ref({}) as any;
const getViewStyle = async () => {
  const { result, status } = await useRequest.post("/java/getViewStyle", {
    matchId: match_id.value,
    gameId: game_id.value,
    liveId: liveId.value ? liveId.value : null,
  });
  if (status === "success") {
    viewStyle.value = result
  }
}
const handleGold = () => {
  showConfirmDialog({
    title: t("确认"),
    confirmButtonText: t("确认"),
    cancelButtonText: t("取消"),
    message:
      t("需要解锁之后可以观看直播,点击确认按钮之后将花费") +
      viewStyle.value.gold +
      t("金币解锁该直播间"),
  })
    .then(() => {
      goldAnchor()
    })
}
// 解锁主播直播
const goldAnchor = async () => {
  if (!userInfo.value) {
    router.push("/login");
  } else {
    const { status } = await useRequest.post(
      "/java/orderpay/goldAnchor",
      {
        matchId: match_id.value,
        liveId: liveId.value,
        gameId: game_id.value,
      }
    );
    if (status == "success") {
      detail.value.hasPay = true
      viewStyle.value.viewStyle = 1
    }
  }
};

onUnmounted(() => {
  clearTimeout(intervalId.value);
  intervalId.value = []
  wsChat.value.close()
})
if (localStorage.getItem('config').enableChat) {
  const obj = {
    title: t("主播私聊"),
    url: `https://m.pandascore.live/salesmartly?url=${result.chatUrl}`,
    type: 1,
  }
  menuList.value.push(obj)
}
// getSEOConfig();
init();
getGiftList();
getViewStyle();
handleChat()
getRoom()
onBeforeUnmount(() => {
  wsChat.value.close()
})
onUpdated(() => {
  nextTick(() => {
    if (scrollDom?.value) {
      scrollDom.value[0].scrollTop = scrollDom.value[0].getBoundingClientRect().top;
    }
  });
});
</script>
<style lang="less" scoped>
.custom_live_time {
  height: 100%;
  width: 100%;
  line-height: 2.19rem;
  background-color: rgba(0, 0, 0, 0.5);
  position: relative;

  .bg {
    height: 100%;
    width: 100%;
    position: absolute;
    top: 0;
    left: 0;
    z-index: -1;
  }

  .time {
    height: 100%;
  }

  .colon {
    display: inline-block;
    margin: 0 .07rem;
    font-weight: 500;
    font-size: .14rem;
    color: #FFFFFF;
    line-height: .20rem;
  }

  .block {
    display: inline-block;
    // width: 22px;
    width: .46rem;
    height: .36rem;
    background: #EFEFEF;
    border-radius: .06rem;
    font-weight: 600;
    font-size: .18rem;
    color: #5B0FF3;
    line-height: .36rem;
    text-align: center;
  }

}

.anchor_switched {
  text-align: center;

  img {
    width: 2.03rem;
    height: 1.62rem;
  }

  .anchor_btn_bg {
    background: #FFFFFF !important;
    border: .01rem solid #EFEFEF;
    color: #000000 !important;
  }

  .anchor_btn {
    width: 1.40rem;
    height: .34rem;
    background: #AA99F6;
    border-radius: .17rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: .14rem;
    color: #FFFFFF;
    line-height: .34rem;
    text-align: center;
    font-style: normal;
    margin: 0 auto .14rem;
  }

  .anchor_switched_conent {
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: .16rem;
    color: #000000;
    line-height: .22rem;
    margin: .04rem 0 .19rem 0;
    font-style: normal;
  }
}

.close_anchor {
  width: .3rem;
  height: .3rem;
  position: fixed;
  z-index: 2010;
  left: 44%;
  bottom: 6%;

  img {
    width: 100%;
    height: 100%;
  }
}

.anchor {
  position: reverse;

  .anchor_img {
    margin-top: .14rem;

    img:nth-child(3n) {
      margin-right: 0;
    }

    img {
      width: 1rem;
      height: 1rem;
      border-radius: .06rem;
      margin-right: .03rem;
      margin-bottom: .03rem;
      object-fit: cover;
    }
  }

  .scrolling_text {
    font-weight: 400;
    font-size: .14rem;
    color: #666666;
    line-height: .20rem;
    text-align: left;
    font-style: normal;
    margin-top: .12rem;
    height: 1rem;
    /* 设置容器高度 */
    overflow-y: scroll;

    /* 开启竖向滚动条 */
    :deep(a) {
      color: #00AAFB;
    }
  }

  .title {
    margin-top: .36rem;
    font-weight: 600;
    font-size: .16rem;
    color: #000000;
    line-height: .22rem;
    text-align: left;
    font-style: normal;

    :deep(a) {
      color: #00AAFB;
    }
  }

  .follow_no {
    background: #ccc !important;

  }

  .follow {
    img {
      width: .1rem;
      height: .1rem;
      margin-right: .04rem;
    }

    // width: .94rem;
    padding: .1rem;
    height: .28rem;
    background: #5e2aff;
    border-radius: .12rem;
    font-weight: 600;
    font-size: .12rem;
    color: #FFFFFF;
    line-height: .28rem;
    text-align: left;
    font-style: normal;
    text-align: center;
  }

  .userAvatar {
    flex: 1;


    .userName {
      font-weight: 600;
      font-size: .16rem;
      color: #000000;
      line-height: .22rem;
      text-align: left;
      font-style: normal;
      margin-left: .12rem;

      .userBrief {
        font-weight: 400;
        font-size: .12rem;
        color: #000000;
        line-height: .17rem;
        text-align: left;
        font-style: normal;
        margin-top: .04rem;
      }
    }

    img {
      width: .44rem;
      height: .44rem;
      border-radius: .06rem;
    }
  }

}

.video_box {
  width: 100%;
  height: 100%;
  background: #141415;
  text-align: center;
  position: relative;

  .ply {
    width: .88rem;
    text-align: center;
    line-height: .24rem;
    height: .24rem;
    background: #FFFFFF;
    border-radius: .12rem;
    font-weight: 400;
    font-size: .12rem;
    color: #000000;
    font-style: normal;
    margin: .08rem auto 0;
  }

  .title {
    font-weight: 400;
    font-size: .12rem;
    color: #FFFFFF;
    line-height: .17rem;
    font-style: normal;
    margin-top: .04rem
  }

  .noLive {
    width: .92rem;
    height: .82rem;
    margin: 0 auto;
  }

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
    height: 0.32rem;
    background: #ffffff;
    border-radius: 0.16rem;
    padding: 0 0.08rem;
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

  }

}

.course_list {

  // margin-bottom: .14rem;
  .conent {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;

    .team {
      width: 40%;
    }

    .eee {
      // width: .52rem;
      // height: .22rem;
      background: #14191E;
      border-radius: .04rem;
      font-size: .12rem;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      color: #FFFFFF;
      // line-height: .22rem;
      // margin: 0 .07rem;
      text-align: center;
      justify-content: center;
    }
  }

  .team_name {
    font-size: .12rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #303133;
    line-height: .17rem;
  }

  .team_icon {
    width: .26rem;
    height: .26rem;
  }

  .startTime {
    width: .35rem;
    height: .20rem;
    font-size: .14rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #303133;
    line-height: .20rem;
  }

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: .12rem 0;
}

.nav {
  .nav_left {
    width: 0.4rem;
    height: 0.4rem;
  }

  &.transparent {
    .van-nav-bar {
      background: transparent;
    }
  }

  &.bg {
    .van-nav-bar {
      background: url("https://img.pandascore.live/static/S2VcY7zK8cjI9mVjxaqsq_750_580.png") no-repeat;
      background-size: 100%;
    }
  }

  .van-nav-bar__left {
    padding: 0;
  }
}

.high_definition_active {
  background: #000 !important;
  color: #fff !important;
}

.high_definition {
  width: 3.24rem;
  height: .44rem;
  background: #F7F7F7;
  border-radius: .04rem;
  line-height: .44rem;
  text-align: center;
  font-size: .14rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 600;
  color: #000000;
  margin-bottom: .12rem;
}

.anchorRoom_box_bottom {
  margin-bottom: .1rem !important;
}

.anchorRoom_box {
  display: flex;
  align-items: center;
  white-space: nowrap;
  width: 500px;
  overflow-x: auto;
  margin: .1rem 0 0 .12rem;

  .anchorRoom {
    // width: 1rem;
    height: .42rem;
    background: #FFFFFF;
    border-radius: .04rem;
    border: .01rem solid #EBEBEB;
    padding: .06rem;
    display: flex;
    align-items: center;
    margin-right: .1rem;

    .anchor_left {
      margin-left: .06rem;

      .rem {
        img {
          width: .1rem;
          height: .1rem;
          margin-right: .02rem;
        }

        display: flex;
        align-items: center;
        font-size: .08rem;
        font-family: PingFangSC,
        PingFang SC;
        font-weight: 400;
        color: #000000;
        line-height: .11rem;
        margin-top: .04rem;
      }

      .name {
        font-size: .12rem;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        color: #000000;
        line-height: .14rem;
        width: .7rem;
      }
    }

    .anchor {
      width: .30rem;
      height: .30rem;
      border-radius: .04rem;
    }
  }
}

iframe {
  overflow: hidden;
}

.container {
  position: relative;

  .attention_icon {
    position: absolute;
    right: .14rem;
    top: .14rem;
    z-index: 999;
    width: .18rem;
  }

  .container_top {
    height: 1.67rem;

    .logo {
      width: 0.4rem;
      height: 0.4rem;
      margin-bottom: 0.08rem;
    }

    .name {
      width: 1rem;
      text-align: center;
    }

    .container_top_btn {
      margin-top: 0.18rem;

      img {
        width: 0.87rem;
        height: 0.24rem;
      }
    }

    .container_top_btn2 {
      margin-top: 0.18rem;
      font-size: 0.12rem;
      color: #fff;

      .noplay {
        color: rgba(255, 255, 255, 0.6);
      }

      >div {
        background: rgba(48, 48, 51, 0.5);
        padding: 0.02rem 0.18rem;
        position: relative;
      }

      >div:before {
        content: "";
        position: absolute;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 1px;
        height: 8px;
        background: rgba(255, 255, 255, 0.4);
      }

      >div:first-child {
        border-top-left-radius: 20rem;
        border-bottom-left-radius: 20rem;
        overflow: hidden;
      }

      >div:last-child {
        border-top-right-radius: 20rem;
        border-bottom-right-radius: 20rem;
        overflow: hidden;
      }

      img {
        width: 0.16rem;
        height: 0.16rem;
      }
    }

    .cenRow {
      font-size: 10px;
      text-align: center;
    }

    // 闪烁
    .shessFontTitle::after {
      content: "'";
      color: #fff;
      animation: fade-data-v-20c6f997 1s infinite;
    }

    @keyframes fade-data-v-20c6f997 {
      0% {
        opacity: 1;
      }

      50% {
        opacity: 0;
      }

      to {
        opacity: 1;
      }
    }
  }

  .container_top.bg202 {
    background: url(https://img.pandascore.live/default/170900262535768935.jpg) center center no-repeat;
    background-size: 100% 100%;
    color: #fff;
  }

  .container_top.bg201 {
    background: url(https://img.pandascore.live/default/170900216043708791.jpg) center center no-repeat;
    background-size: 100% 100%;
    color: #fff;
  }

  .gift_con_conent {
    width: 3.61rem;
    // height: 1.26rem;
    background: url("https://img.pandascore.live/default/171506348779073521.jpg") center center no-repeat;
    background-size: 100% 100%;
    margin: 0.06rem auto;
    padding: .12rem;
  }

  .gift_con {
    width: 3.61rem;
    height: 0.48rem;
    background: url("https://img.pandascore.live/default/170182892133771177.jpg") center center no-repeat;
    background-size: 100% 100%;
    margin: 0.06rem auto;
    padding-left: 0.12rem;
    padding-right: 0.15rem;


  }

  .gift_conent {
    width: 100%;
    height: .28rem;
    line-height: .28rem;
    background: #373C43;
    border-radius: .06rem;
    // padding: .05rem .15rem .12rem .1rem;
    font-weight: 400;
    font-size: .12rem;
    color: #FFFFFF;
    // line-height: .17rem;
    margin-top: .1rem;
    position: relative;

    .gift_text {
      width: 85%;
    }

    .gift_moent {
      // position: absolute;
      // right: .15rem;
      // bottom: .12rem;  
      font-weight: 400;
      font-size: .12rem;
      color: #00AAFB;
      // line-height: .17rem;
      font-style: normal;
      align-items: center;
      justify-content: flex-end;

      img {
        width: .08rem;
        height: 0.08rem;
      }
    }

    .text_two {
      text-overflow: -o-ellipsis-lastline;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      -webkit-box-orient: vertical;
      word-wrap: break-word;
      white-space: normal;
      word-break: break-all;
      width: 90%;
    }
  }

  .user_avatar {
    font-size: 0.14rem;
    color: #ffffff;

    span {
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
      width: 1rem;
    }

    img {
      width: 0.24rem;
      height: 0.24rem;
      border-radius: 0.06rem;
      margin-right: 0.06rem;
      object-fit: cover;
    }
  }

  .gift_btn_con {
    .gift_btn {
      border: 1px solid rgba(255, 255, 255, 0.2);
      font-size: 0.12rem;
      color: #ffffff;
      border-radius: 0.06rem;
      // width: 0.5rem;
      height: 0.24rem;
      margin-left: 0.06rem;
      cursor: pointer;

      img {
        width: 0.1rem;
        height: 0.1rem;
        margin-right: 0.04rem;
      }
    }

    .gift_btn2 {
      background: #5e2aff;
      border: 1px solid #5e2aff;
    }
  }


  .gift_con_panel {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 9;

    .bg {
      position: fixed;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.2);
      z-index: -1;
    }

    .gift_bottom {
      position: fixed;
      left: 0;
      bottom: 0;

      .box_3 {
        width: 3.75rem;
        background: linear-gradient(270deg, #000000 0%, #5e2aff 100%);
        padding: 0.09rem 0.12rem 0.28rem 0.12rem;
        border-radius: 0.1rem 0.1rem 0rem 0rem;
      }

      .image-text_31 {
        width: 0.93rem;
      }

      .thumbnail_6 {
        width: 0.16rem;
        height: 0.16rem;
        margin-right: 0.04rem;
      }

      .text-group_5 {
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 0.12rem;
        font-family: PingFangSC-Regular;
        font-weight: NaN;
        text-align: left;
        white-space: nowrap;
        line-height: 0.17rem;
      }

      .image-text_32 {
        width: 0.54rem;
      }

      .text-group_6 {
        overflow-wrap: break-word;
        color: rgba(255, 255, 255, 1);
        font-size: 0.12rem;
        font-family: PingFangSC-Regular;
        text-align: left;
        white-space: nowrap;
        line-height: 0.17rem;
      }

      .thumbnail_7 {
        width: 0.16rem;
        height: 0.16rem;
        margin-top: 0.01rem;
      }

      .gift_list_con {
        width: 3.75rem;
        background: #151516;
        padding: 0.2rem 0.1rem 0.4rem 0.1rem;
        margin-top: -0.2rem;

        .gift_list {
          flex-flow: wrap;

          .gift_item {
            width: 0.88rem;
            // height: 1.18rem;

            .gift_img {
              width: 0.6rem;
              height: 0.6rem;
            }

            .gift_name {
              font-size: 0.12rem;
              font-weight: 500;
              color: #ffffff;
              margin-top: 0.1rem;
              margin-bottom: 0.02rem;
            }

            .gift_gold {
              font-size: 0.1rem;
              font-weight: 400;
              color: rgba(255, 255, 255, 0.55);
            }
          }

          .gift_item.on {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 0.06rem;
            border: 1px solid rgba(255, 255, 255, 0.5);
            position: relative;
            overflow: hidden;

            .gift_gold2 {
              font-size: 0.12rem;
              color: #ffffff;
              text-align: center;
            }

            .gift_btn {
              background: #5e2aff;
              color: #ffffff;
              font-size: 0.12rem;
              width: 0.84rem;
              height: 0.3rem;
              cursor: pointer;
            }
          }
        }
      }
    }
  }

  .container_bot {
    min-height: 0.35rem;
    padding: 0 0.02rem;

    .team_top {
      width: 100%;

      .team_width {
        width: 33%;
      }
    }

    .team_logo {
      width: 0.3rem;
      height: 0.3rem;
      position: relative;

      img {
        width: 100%;
        height: 100%;
      }

      .line {
        width: 0.2rem;
        height: 0.1rem;
        position: absolute;
        top: -0.08rem;
        left: 0;
        right: 0;
        margin: auto;
      }
    }

    .team_round {
      height: 0.2rem;
      background: #f5f7fa;
      border-radius: 0.06rem;
      padding: 0 0.13rem;
      margin-bottom: 0.03rem;
      font-size: 0.12rem;
    }

    .team_score {
      width: 0.21rem;
      height: 0.16rem;
      background: #f5f7fa;
      border-radius: 0.03rem;
      color: #29c979;
      font-size: 0.12rem;
      font-family: "DIN-Bold";
      text-align: center;
      margin: 0 0.03rem;
    }

    .team_mao {
      font-size: 18px;
      line-height: 0.18rem;
      margin: 0 0.02rem;
    }

    .team_event_icon {
      width: 0.18rem;
      height: 0.18rem;
      margin: 0 0.02rem;
    }
  }

  .live_alert {
    background: #333;
    border-radius: 0.16rem;
    color: #ffffff;
    font-size: 0.16rem;

    .cn_alert {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.2rem 0;
      font-size: 0.16rem;
      font-weight: 600;
      color: #333;
      line-height: 0.3rem;

      .gold {
        // width: 126px;
        // height: 40px;
        background: rgba(0, 0, 0, 0.4);
        border-radius: 0.2rem;

        font-weight: 400;
        color: #ffffff;
        line-height: 22px;
        padding: 0.04rem 0.1rem;
        margin-left: 0.08rem;
      }
    }
  }

  :deep(.van-tabs__line) {
    bottom: 0.19rem;
  }

  :deep(.van-tab) {
    margin-right: 0.1rem;
  }

  .tab {
    height: 0.44rem;
    line-height: 0.44rem;
    padding: 0 0.1rem;

    img {
      width: 0.16rem;
      height: 0.16rem;
    }

    span {
      margin-left: 0.04rem;
      font-size: 0.14rem;
      color: #303133;
      font-weight: 500;
    }
  }

  .expert_list {
    .expert_item {
      padding: 0 0.16rem;
      padding-top: 0.1rem;
      padding-bottom: 0.1rem;
      border-bottom: 1px solid #eff0f2;

      .expert_info {
        .expert_img {
          width: 0.42rem;
          height: 0.42rem;
          border-radius: 100%;
          border: 1px solid #bfc2cc;
          margin-right: 0.06rem;

          img {
            width: 0.36rem;
            height: 0.36rem;
            border-radius: 100%;
          }
        }

        .expert_desc_box {
          .expert_name {
            font-weight: 500;
            color: #303133;
            font-size: 0.14rem;
          }

          .expert_desc {
            font-weight: 500;
            color: #909399;
            font-size: 0.12rem;
            text-overflow: ellipsis;
            white-space: nowrap;
            overflow: hidden;
            width: 2rem;
          }
        }

        .expert_accuracy {
          color: #d7372e;
          font-size: 0.1rem;
          text-align: right;

          .s2 {
            font-size: 0.2rem;
            font-weight: bold;
          }
        }
      }

      .expert_txt {
        color: #303133;
        font-weight: 500;
        font-size: 0.14rem;
        margin-top: 0.1rem;
        margin-bottom: 0.12rem;
        line-height: 0.22rem;
        -webkit-line-clamp: 2; // 设置两行文字溢出
        display: -webkit-box;
        /** 对象作为伸缩盒子模型显示 **/
        -webkit-box-orient: vertical;
        /** 设置或检索伸缩盒对象的子元素的排列方式 **/
        overflow: hidden;
        /** 隐藏超出的内容 **/
      }

      .expert_outer {
        .expert_time {
          font-size: 0.12rem;
          color: #909399;
        }

        .expert_number {
          .expert_lostFefund {
            font-size: 0.12rem;
            color: #355aff;
          }

          .line {
            font-size: 0.12rem;
            color: #909399;
            margin: 0 0.08rem;
          }

          .expert_gold {
            img {
              width: 0.24rem;
              height: 0.24rem;
            }

            font-size: 0.18rem;
            color: #ffa635;
          }
        }
      }

      .prediction_buy_list {
        display: flex;
        align-items: center;
        font-size: 0.12rem;
        color: #909399;

        .prediction_user_list {
          display: flex;

          .icon_user {
            width: 0.2rem;
            height: 0.2rem;
            margin-left: -0.1rem;
            border-radius: 100%;
          }

          .icon_user:first-child {
            margin-left: 0;
          }
        }

        .first_pay {
          width: 1.5rem;
          text-align: right;

          .s1 {
            border: 1px solid #e51f1f;
            font-size: 0.11rem;
            color: #e51f1f;
            border-radius: 2px;
            padding: 0 0.04rem;
          }

          .s2 {
            text-decoration: line-through;
            margin-left: 0.1rem;
          }
        }
      }

      .expert_purchase {
        margin-top: 0.16rem;

        .expert_purchase_img {
          img {
            width: 0.2rem;
            height: 0.2rem;
            border-radius: 100%;
            margin-left: -0.1rem;
            position: relative;
          }

          img:nth-child(1) {
            margin-left: 0;
            z-index: 9;
          }

          img:nth-child(2) {
            z-index: 8;
          }

          img:nth-child(3) {
            z-index: 7;
          }

          .expert_purchase_number {
            font-size: 0.12rem;
            color: #909399;
            margin-left: 0.08rem;
          }
        }
      }
    }
  }

  .expert_list_no {
    color: rgb(153, 153, 153);
    text-align: center;
  }
}

// 聊天室
.reconnect-room {
  font-size: .12rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  color: #FFAF14;
  line-height: .17rem;
  margin-top: .04rem;
}

.welcome {
  font-size: .12rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  color: #FFAF14;
  line-height: .17rem;

  .connecting {
    margin-top: .04rem;
  }

  .connection-successful {
    margin-top: .04rem;
    margin-bottom: .1rem;
  }

  .welcome_title {
    margin-top: 0.08rem;
    display: flex;
    position: relative;

    p {
      text-indent: .16rem;
    }

    img {
      width: .12rem;
      height: .12rem;
      position: absolute;
      top: 0.02rem;
      left: 0;
    }
  }
}

.advertisement {

  img {
    width: .12rem;
    height: .12rem;
    margin-right: .03rem;
    margin-left: .18rem;
  }

  display: flex;
  align-items: center;
  width: 100%;
  height: .30rem;
  background: #FFF9E5;
  font-size: .12rem;
  font-weight: 400;
  color: #816F5E;
}

.message-fix {
  position: fixed;
  bottom: .55rem;
  left: 50%;
  transform: translateX(-50%);

  .reconnect {
    width: 1.22rem;
    height: .36rem;
    background: #F0A20C;
    border-radius: .20rem;
    font-size: .14rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #FFFFFF;
    line-height: .36rem;
    text-align: center;
  }

  .message-bottom {
    width: 1rem;
    height: .3rem;
    background: #F21D1D;
    border-radius: .20rem;
    font-size: .12rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #FFFFFF;
    line-height: .3rem;
    text-align: center;
  }
}

.zhezhao {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
}

.send-box {
  background: #fff;
  z-index: 1;
  box-sizing: revert;
  position: fixed;
  bottom: 0;
  left: 50%;
  width: 100%;
  display: flex;
  align-items: center;
  max-width: 750px;
  transform: translateX(-50%);
}


.quick-tit {
  background: #fff;
  height: 0.46rem;
  line-height: 0.46rem;
  font-size: 0.14rem;
  color: #303133;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 0.14rem;
  padding-right: 0.17rem;
  font-weight: bold;

  .quick-tit-icon {
    width: 0.29rem;
    display: inline-block;
    vertical-align: middle;
    margin-right: 0.03rem;
  }

  .quick-tit-down {
    width: 0.2rem;
    height: 0.2rem;
    line-height: 0.46rem;
    display: block;
  }
}

.quick-phrase {
  padding: 0 0.14rem;

  span {
    background: #fff;
    border-radius: 2rem;
    font-size: 0.12rem;
    color: #303133;
    border: 1px solid #c9cbff;
    padding: 0.07rem 0.23rem;
    margin-top: 0.1rem;
    margin-right: 0.09rem;
    display: inline-block;
  }
}


.quick-send {
  width: 0.61rem;
}

.chat-horn {
  color: #ffa635;
  font-size: 0.12rem;

  img {
    width: 0.17rem;
    height: 0.17rem;
    display: inline-block;
    vertical-align: middle;
  }
}

.chat-user {
  img {
    width: 0.14rem;
    height: 0.14rem;
    display: inline-block;
    vertical-align: middle;
  }
}

.chat-name {
  font-size: 0.12rem;
  display: inline-block;
  vertical-align: middle;
}

.chat-kill {
  font-size: 0.12rem;
  color: #303133;

  img {
    width: 0.14rem;
    margin: 0 0.03rem;
    display: inline-block;
    vertical-align: middle;
  }

  span {
    display: inline-block;
    vertical-align: middle;
  }
}

.chatRoom {
  width: 100%;
  height: 100%;
  background: #fff;

  .chatList {
    width: 100%;
    height: calc(100vh - 3.2rem);
    overflow-y: scroll;
    padding: 0 0.18rem;
    font-size: 0.12rem;
    margin-bottom: .5rem;

    .level-img {
      height: .14rem;
      display: inline-block;
    }

    .vip {
      width: 0.16rem;
      display: inline-block;
    }

    .chatItem {
      margin-bottom: 0.14rem;

      .chatName_level_1 {
        color: #3270E7 !important;
      }

      .chatName_level_2 {
        color: #D37B2F !important;
      }

      .chatName {
        color: #bfc2cc;
        font-size: .12rem;
        font-weight: 400;
        line-height: .17rem;
      }

      .chatContent-left {
        font-size: .12rem;
        font-weight: 400;
        color: #D37B2F;
        line-height: .17rem;
      }

      .chatContent-color {
        color: #D37B2F !important;
      }

      .chatContent {
        font-size: .12rem;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        color: #000000;
        line-height: .17rem;
      }
    }
  }
}

.send_box {
  width: 2.83rem;
  height: 0.46rem;
  background: #f4f8fb;
  border-radius: 0.23rem;
  color: #bfc2cc;
  font-size: 0.14rem;
  padding-left: 0.23rem;
  margin-top: 0.06rem;
  margin-left: 0.1rem;
}

.send {
  width: 100%;
  padding: 0 0.16rem;
  background: #fff;
  height: 0.58rem;
  display: flex;
  align-items: center;

  .send_area {
    border-radius: 0.23rem;
    border: 0.02rem solid #29c979;
    width: 2.78rem;
  }

  .send_btn {
    font-size: 0.16rem;
    width: 0.6rem;
    height: 0.46rem;
    background: #29c979;
    border-radius: 0.16rem;
    opacity: 0.5;
    color: #fff;

    &.active {
      opacity: 1;
    }
  }
}

.report-con {
  position: fixed;
  left: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  height: 100%;
  width: 100%;

  .report-box {
    position: fixed;
    left: 0;
    bottom: 0;
    width: 100%;
    color: #377af7;
    text-align: center;

    .report-name {
      color: #d7d7d7;
      font-size: 0.2rem;
    }

    .report-radius {
      border-radius: 0.06rem;
      overflow: hidden;

      div {
        height: 0.4rem;
        line-height: 0.4rem;
        font-size: 0.12rem;
        background: #fff;
      }
    }

    .report-text {
      border-top: 1px solid #d7d7d7;
      border-bottom: 1px solid #d7d7d7;
    }

    .report-close {
      border-radius: 0.06rem;
      cursor: pointer;
      margin-top: 0.05rem;
      height: 0.4rem;
      line-height: 0.4rem;
      font-size: 0.12rem;
      background: #fff;
    }
  }
}

.red {
  color: #ed6b6b;
}

.blue {
  color: #6b7ced;
}
</style>