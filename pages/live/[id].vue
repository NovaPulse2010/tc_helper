<template>
  <van-loading type="spinner" class="loading flex-center" v-if="loading" />
  <div class="container" v-else>
    <van-nav-bar
      fixed
      placeholder
      class="nav"
      :border="false"
      :z-index="99"
      @click-left="handleBackClick"
    >
      <template #left>
        <img
          src="https://img.pandascore.live/static/hQ-DWKqcCZ9iXt2d5biEF_120_120.png"
          alt=""
          class="nav_left"
        />
      </template>
      <template #title>
        <div class="flex-y-center">
          {{ titleBar }}
          <div class="custom_live_item flex-center">
            <img
              src="https://img.pandascore.live/static/live_hot.png"
              alt=""
              srcset=""
            />
            {{ detail.hot }}
          </div>
        </div>
      </template>
    </van-nav-bar>
    <div v-if="isDetail" class="no_math flex-center">
      <div>
        <img
          class="no_math_img"
          src="https://img.pandascore.live/static/live_math.png"
          alt=""
          srcset=""
        />
        <div class="no_math_text">
          {{ $t("暂时找不到该主播，去首页看看其他内容吧") }}
        </div>
        <van-button
          class="no_math_buttom"
          @click="goHomepage"
          size="small"
          round
          color="#000000"
          >{{ $t("去首页") }}</van-button
        >
      </div>
    </div>
    <div v-else>
      <div style="height: 2.19rem; position: relative">
        <!-- 预告倒计时 -->
        <div
          v-if="detail.anchorMessage && detail.anchorMessage.isReservation"
          class="custom_live_time"
        >
          <img class="bg" :src="detail.anchorMessage.cover" alt="" srcset="" />
          <van-count-down :time="detail.timeLeft" class="flex-center time">
            <template #default="timeData">
              <span class="block">{{ timeData.days }}</span>
              <span class="colon">{{ $t("天") }}</span>
              <span class="block">{{ timeData.hours }}</span>
              <span class="colon">{{ $t("时") }}</span>
              <span class="block">{{ timeData.minutes }}</span>
              <span class="colon">{{ $t("分") }}</span>
              <span class="block">{{ timeData.seconds }}</span>
              <span class="colon">{{ $t("秒") }}</span>
            </template>
          </van-count-down>
        </div>
        <!-- position: relative; -->
        <div v-else-if="playLiveRecordUrl" style="height: 2.19rem">
          <Xgplayer :url="playLiveRecordUrl" :isLive="false" />
          <div
            class="return_streaming flex-center"
            @click="playLiveRecordUrl = ''"
          >
            {{ $t("回直播")
            }}<img src="https://img.pandascore.live/static/anchor_back.png" />
          </div>
        </div>
        <div v-else style="height: 2.19rem">
          <!-- <div class="custom_live_box flex-y-center">
            <div class="custom_live_item flex-center " v-if="detail.match">
              <img src="https://img.pandascore.live/static/live_label.png" alt="" srcset="" />
              {{ handleGameIdList(detail.match.gameId)?.name }}
            </div>
            <div class="custom_live_item flex-center ">
              <img src="https://img.pandascore.live/static/live_hot.png" alt="" srcset="" />
              {{ detail.hot }}
            </div>
          </div> -->
          <!-- 登录才能看直播 -->
          <NuxtLink
            v-if="
              detail.anchorMessage &&
              detail.anchorMessage.viewStyle === 0 &&
              !token
            "
            class="video_box flex flex-col justify-center"
            to="/login"
          >
            <img
              class="noLive"
              src="https://img.pandascore.live/static/login_ply_img.png"
            />
            <div class="title">{{ $t("登录观看这场比赛") }}</div>
            <div class="ply">{{ $t("登录") }}</div>
          </NuxtLink>
          <!-- 付费才能看直播 -->
          <div
            class="video_box"
            v-else-if="
              detail.anchorMessage &&
              detail.anchorMessage.viewStyle === 3 &&
              !detail.anchorMessage.hasPay
            "
          >
            <div class="anchor_glod_con">
              <span class="llk"></span>
              <div class="flex-y-center anchor_card_cover_text">
                <img src="https://img.pandascore.live/static/suo.png" alt="" />
                <div>{{ detail.userName }}</div>
              </div>
              <div
                v-if="detail.anchorMessage.payType === 'DIAMOND'"
                class="anchor_glod"
                @click="handleGold"
              >
                <img
                  src="https://img.pandascore.live/static/diamonds_logo.png"
                />
                {{ detail.anchorMessage.gold }}{{ $t("钻石解锁") }}
              </div>
              <div v-else class="anchor_glod" @click="handleGold">
                <img src="https://img.pandascore.live/static/gold_coins.png" />
                {{ detail.anchorMessage.gold }}{{ $t("金币解锁") }}
              </div>
            </div>
          </div>
          <Xgplayer
            v-else-if="detail.anchorMessage && detail.anchorMessage.liveUrl"
            :url="detail.anchorMessage.liveUrl"
            :viewStyle="detail.anchorMessage.viewStyle"
            :matchId="detail.userId"
          />
          <div class="notice_box" v-else>
            <div class="notice_title flex-center">
              {{ $t("主播暂未开播，晚点再来看看吧~") }}
            </div>

            <img
              class="live_notice"
              src="https://img.pandascore.live/static/live_notice.png"
              alt=""
              srcset=""
            />
            <img
              class="live_notice_bg"
              src="https://img.pandascore.live/static/live_notice_bg.png"
              alt=""
              srcset=""
            />
          </div>
        </div>
      </div>

      <!-- 主播送礼 -->
      <!-- <div class="gift_con_conent">
        <div class="flex-y-center flex-x-between">
          <div class="user_avatar flex-y-center">
            <img :src="detail.userAvatar">
            <div>
              <div class=" name_span">{{ detail.userName }}</div>
              <div class="userId flex-y-center">
                <img src="https://img.pandascore.live/static/live_id.png" alt="">
                {{ detail.userId }}
                <span></span>
                <img class="userId_right" src="https://img.pandascore.live/static/live_fans.png" alt="">
                {{ detail.followerCount }}
              </div>

            </div>
          </div>
          <div class="gift_btn_con flex">
            <div class="gift_btn flex-center" @click="copyText(windowUrl)">
              <img src="https://img.pandascore.live/default/170182929601483004.jpg" alt="">
              <span>{{ $t('分享') }}</span>
            </div>
            <div class="gift_btn flex-center" @click="followUser">
              <img v-if="detail.isAttention != true" src="https://img.pandascore.live/default/170182966533104967.jpg"
                alt="">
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
            <img src="https://img.pandascore.live/static/live_backups.png" alt="" srcset="">
          </div>
        </div>
      </div> -->

      <!-- 送礼物 -->
      <div class="gift_con_panel" v-if="giftShow">
        <div class="bg" @click="giftShow = false"></div>
        <div class="gift_bottom">
          <div class="box_3 flex-x-between flex-y-center">
            <div class="image-text_31 flex-y-center">
              <img
                class="thumbnail_6"
                referrerpolicy="no-referrer"
                src="https://img.pandascore.live/default/170183049156671017.jpg"
              />
              <span class="text-group_5"
                >{{ $t("我的金币：") }}{{ userGoldInfo }}</span
              >
            </div>
          </div>
          <div class="gift_list_con">
            <div class="gift_list flex">
              <div
                :class="giftIndex == index ? 'on' : ''"
                class="gift_item flex-col flex-center"
                @click="clickGift(item, index)"
                v-for="(item, index) in giftList"
                :key="index"
              >
                <img class="gift_img" :src="item.imgUrl" alt="" />

                <template v-if="giftIndex != index">
                  <span class="gift_name">
                    {{ item.name }}
                  </span>
                  <span class="gift_gold">
                    {{ item.gold }}{{ $t("金币") }}
                  </span>
                </template>

                <template v-if="giftIndex == index">
                  <div class="gift_gold2">{{ item.gold }}{{ $t("金币") }}</div>
                  <div
                    class="gift_btn flex-center"
                    @click.stop="giveGift(item)"
                  >
                    {{ $t("赠送") }}
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
      <van-tabs
        v-model:active="current"
        sticky
        color="#000"
        title-inactive-color="#999"
        shrink
        line-width="18"
        line-height="4"
      >
        <van-tab
          :title="item.title"
          v-for="(item, index) in menuList"
          :key="index"
        >
          <div
            :class="
              current == 1
                ? 'anchorRoom_box anchorRoom_box_bottom'
                : 'anchorRoom_box'
            "
            v-if="
              detail.anchorRoom && (current == 0 || current == 1) && !liveId
            "
          >
            <nuxt-link
              class="anchorRoom"
              v-for="(items, indexs) in detail.anchorRoom"
              :key="indexs"
              :to="`/live/${items.roomId}`"
              target="_blank"
            >
              <img class="anchor" :src="items.userAvatar" alt="" srcset="" />
              <div class="anchor_left">
                <div class="name text_over">{{ items.userName }}</div>
                <div class="rem">
                  <img
                    src="https://img.pandascore.live/default/170374525000326607.jpg"
                    alt=""
                    srcset=""
                  />{{ items.popularity }}
                </div>
              </div>
            </nuxt-link>
          </div>

          <iframe
            v-if="item.type == 1"
            @load="iframeLoaded"
            :src="item.url"
            :key="item.url"
            :height="stickyTop"
            width="100%"
            frameborder="0"
          ></iframe>
          <div v-else-if="item.type == 2">
            <div class="tab flex-y-center">
              <img
                src="https://img.pandascore.live/static/171055523122445510.png "
              />
              <span>{{ $t("推荐专家") }}</span>
            </div>
            <div
              class="expert_list"
              v-for="(item, index) in expertPlansList"
              :key="index"
            >
              <div class="expert_item">
                <NuxtLink class :to="`/plan/${item.expertPlanId}`">
                  <div class="expert_info flex-x-between flex-y-center">
                    <div class="flex-x-between flex-y-center">
                      <div class="expert_img flex-center">
                        <img :src="item.userAvatar" />
                      </div>
                      <div class="expert_desc_box">
                        <div class="expert_name">{{ item.userName }}</div>
                        <div class="expert_desc">
                          {{ item.userDescription }}
                        </div>
                      </div>
                    </div>
                    <div class="expert_accuracy">
                      <span class="s1">{{ $t("准确率") }}</span>
                      <span class="s2">{{ item.accuracy.toFixed(1) }}</span>
                      <span class="s3">%</span>
                    </div>
                  </div>
                  <div class="expert_txt">{{ item.title }}</div>
                  <div class="expert_outer flex-x-between">
                    <div class="expert_time">
                      {{ formatDate(item.publishTime) }}
                    </div>
                    <div class="expert_number flex-center">
                      <div class="expert_lostFefund" v-if="item.lostFefund">
                        {{ $t("不中退币") }}
                      </div>
                      <span class="line" v-if="item.lostFefund">|</span>
                      <div class="expert_gold flex-center">
                        <img
                          v-if="item.payType === 'DIAMOND'"
                          src="https://img.pandascore.live/static/diamonds_logo.png"
                        />
                        <img
                          v-else
                          src="https://img.pandascore.live/default/171084131697734219.jpg "
                        />
                        <span>
                          {{
                            item.firstPayPlans == true
                              ? item.firstPlansGolds
                              : item.gold
                          }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="prediction_buy_list flex-x-between">
                    <div class="flex-center">
                      <div
                        class="prediction_user_list"
                        v-if="item.buyCount > 0"
                      >
                        <img
                          class="icon_user"
                          v-for="(item2, index2) in item.buyUserAvatar"
                          :key="index2"
                          :src="item2"
                        />
                      </div>
                      <span v-if="item.buyCount > 0"
                        >{{ item.buyUserName }}{{ $t("等") }}{{ item.buyCount
                        }}{{ $t("人刚刚购买了") }}</span
                      >
                    </div>
                    <div class="first_pay" v-if="item.firstPayPlans == true">
                      <span class="s1">{{ $t("首单特惠") }}</span>
                      <span class="s2">{{ $t("原价：") }}{{ item.gold }}</span>
                    </div>
                  </div>

                  <!-- <div class="expert_purchase " v-if="item.buyCount>0">
								<div class="expert_purchase_img flex">
									<img v-for="(item2,index2) in item.buyUserAvatar" :key="index2" :src="item2" alt="">
									<div class="expert_purchase_number">
										{{item.buyUserName}}等{{item.buyCount}}人刚刚购买了
									</div>
								</div>
                </div>-->
                </NuxtLink>
              </div>
            </div>
            <div class="expert_list_no" v-if="expertPlansList.length == 0">
              <img
                src="https://img.pandascore.live/images/a3701710-7a1f-4816-9921-798c68ff068a_396_321.png"
                alt=""
                srcset=""
              />
              {{ $t("暂无数据") }}
            </div>
          </div>
          <!-- 主播页面 -->
          <div class="play_page" v-else-if="item.type === 'zhubo'">
            <div class="play_box">
              <div class="flex-x-between flex-y-center">
                <div class="flex-y-center">
                  <van-image
                    round
                    width=".4rem"
                    height=".4rem"
                    :src="detail.userAvatar"
                  />
                  <div class="play_left">
                    <div class="flex-y-center plat_name">
                      <!-- <van-image width=".3rem" height=".12rem"
                        src="https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg" /> -->
                      <span>{{ detail.userName }}</span>
                    </div>
                    <div class="paly_num">
                      ID {{ detail.userId }}<van-divider vertical />{{
                        detail.followerCount || 0
                      }}
                      {{ $t("粉丝") }}
                    </div>
                  </div>
                </div>
                <van-button class="play_btn" @click="followUser">{{
                  detail.isAttention ? $t("已关注") : $t("关注")
                }}</van-button>
              </div>
              <div class="play_text">{{ $t("简介") }}：{{ detail.brief }}</div>
              <div class="flex-wrap flex play_details">
                <van-image
                  width="1rem"
                  height="1rem"
                  v-for="(item, index) in detail.introduceImages"
                  :key="index"
                  alt=""
                  :src="item"
                />
              </div>
              <div class="play_details" v-html="detail.detailIntroduce"></div>
            </div>
            <div class="play_title flex-y-center">
              <van-image
                width=".14rem"
                height=".14rem"
                src="https://img.pandascore.live/static/playback.png"
              /><span>{{ $t("直播回放") }}</span>
            </div>
            <div class="play_steps">
              <van-list
                v-model:loading="liveLoading"
                :loading-text="$t('加载中')"
                :immediate-check="false"
                :finished="isEndRecord"
                :finished-text="$t('没有更多了')"
                @load="handleliveRecord"
              >
                <van-steps
                  direction="vertical"
                  active-color="#550CEC"
                  active-icon="video"
                >
                  <van-step
                    v-for="(item, index) in liveRecordList"
                    :key="index"
                  >
                    <div class="play_steps_text">
                      {{
                        lang == "zh_CN"
                          ? dayjs(item.startTime * 1000).format(
                              "YYYY/MM/DD HH: mm"
                            )
                          : dayjs(item.startTime * 1000).format(
                              "DD / MM / YYYY HH: mm"
                            )
                      }}
                      {{ item.title }}
                    </div>
                    <div
                      class="play_steps_pos"
                      @click="playLiveRecord(item.url)"
                    >
                      <van-image
                        width="1.8rem"
                        height="1.02rem"
                        class="play_steps_img"
                        radius=".04rem"
                        :src="
                          item.cover ||
                          'https://img.pandascore.live/config/liveDefault.png'
                        "
                      />
                      <div class="play_steps_duration" v-if="item.duration">
                        {{ dayjs.utc(item.duration * 1000).format("HH:mm:ss") }}
                      </div>
                    </div>
                  </van-step>
                </van-steps>
                <template #finished>
                  <div v-if="liveRecordList.length === 0" class="empty">
                    <div class="empty_icon">
                      <img src="../assets/img/empty.png" alt="" />
                    </div>
                    <div class="text">{{ $t("暂无数据") }}</div>
                  </div>
                  <div v-else>
                    {{ $t("没有更多了") }}
                  </div>
                </template>
              </van-list>
            </div>
          </div>
          <!-- 聊天室页面 -->
          <div class="chatRoom flex-col" v-else-if="item.type === 'chat'">
            <!-- 广告 -->
            <div class="advertisement">
              <img
                src="https://img.pandascore.live/static/l28wYMfv_pNvWFvRrIr97_24_24.png"
                alt=""
                srcset=""
              />
              <span v-html="parseLinks(chatInfo.notice)"></span>
            </div>
            <div
              class="chatList"
              id="chatList"
              ref="scrollDom"
              @scroll="handleScroll"
            >
              <!-- 链接 -->
              <div class="welcome">
                <div class="welcome_title">
                  <img
                    src="https://img.pandascore.live/static/RG3_v-YsLj0NcMgek3-5F_24_24.png"
                    alt=""
                    srcset=""
                  />
                  <p v-html="parseLinks(chatInfo.welcome)"></p>
                </div>
                {{ wsChat.status }}
                <div class="connecting">{{ $t("房间连接中…") }}</div>
                <div
                  class="connection-successful"
                  v-if="wsChat.status === 'OPEN'"
                >
                  {{ $t("房间连接成功！") }}
                </div>
              </div>
              <div
                class="chatItem"
                :class="
                  (item.isVip || item.isSVip) && item.content === '来了'
                    ? ' chatItem_content'
                    : !item.userId
                    ? ' chatItem_userId'
                    : ''
                "
                v-for="(item, index) in chatList"
                :key="index"
              >
                <div @click="openReportBtn(item)">
                  <!-- vip -->
                  <img
                    class="vip"
                    v-if="item.isSVip"
                    src="https://img.pandascore.live/static/SVIP5.png"
                  />
                  <img
                    class="vip"
                    v-else-if="item.isVip"
                    src="https://img.pandascore.live/static/vip5.png"
                  />
                  <!-- 主播 -->
                  <span v-else-if="item.hasAnchorMe">
                    <img
                      class="level-img"
                      src="https://img.pandascore.live/static/anchor2x.png"
                      alt=""
                    />
                  </span>
                  <!-- 管理员 -->
                  <span v-else-if="item.hasFictitious">
                    <img
                      class="level-img"
                      src="https://img.pandascore.live/static/admin2x.png"
                      alt=""
                    />
                  </span>
                  <span v-else="item.level">
                    <img
                      class="level-img"
                      :src="handLevelList(item.level)?.logo"
                      alt=""
                    />
                  </span>
                  <!-- ------------------icon -->
                  <!-- vip 来了 -->
                  <!-- <span v-if="(item.isVip || item.isSVip) && item.content === '来了'" class="honorable">尊贵的VIP用户</span> -->
                  <!-- 管理员 来了 -->
                  <span
                    class="chatName"
                    v-if="item.userName"
                    :class="
                      (item.hasFictitious || item.hasAnchorMe) &&
                      item.content === '来了'
                        ? 'chatName_hasFictitious'
                        : (item.isVip || item.isSVip) && item.content === '来了'
                        ? 'chatName_vip'
                        : item.level >= 6
                        ? 'chatName_level_2'
                        : 'chatName_level_1'
                    "
                  >
                    {{ item.userName }}</span
                  >
                  <span
                    v-if="item.content !== '来了' && item.userId"
                    :class="
                      item.level >= 6 ? 'chatName_level_2' : 'chatName_level_1'
                    "
                    >：</span
                  >
                  <span
                    v-if="item.userId"
                    class="chatContent"
                    :class="
                      (item.hasFictitious || item.hasAnchorMe) &&
                      item.content === '来了'
                        ? 'chatName_hasFictitious'
                        : (item.isVip || item.isSVip) && item.content === '来了'
                        ? ' chatContent-color'
                        : item.content === '来了'
                        ? ' chatContent-coming'
                        : item.level >= 6
                        ? ' chatContent-color'
                        : ''
                    "
                  >
                    <span v-html="parseLinks(item.content)" @click.stop></span>
                  </span>
                  <!-- 送礼物-->
                  <span v-else class="chatContent_li">{{ item.content }}</span>
                </div>
              </div>
              <div class="reconnect-room" v-if="!network">
                {{ $t("房间断开链接") }}
              </div>
              <div class="reconnect-room" v-if="!network">
                {{ $t("正在尝试重连…") }}
              </div>
              <!-- <div class="reconnect-room" v-if="networkOne">房间链接成功！</div> -->
            </div>

            <!-- 举报 -->
            <van-popup
              v-model:show="reportShow"
              position="bottom"
              closeable
              round
            >
              <div class="report_show">
                <van-image
                  v-if="config.public.NUXT_CHANNEL == 'ty121'"
                  fit="cover"
                  round
                  width=".74rem"
                  height=".74rem"
                  :src="
                    reportList.avatar ||
                    'https://img.pandascore.live/config/pcIcon.png'
                  "
                />
                <van-image
                  v-else-if="config.public.NUXT_CHANNEL == 'ty122'"
                  fit="cover"
                  round
                  width=".74rem"
                  height=".74rem"
                  :src="
                    reportList.avatar ||
                    'https://img.pandascore.live/static/logo1.png'
                  "
                />
                <van-image
                  v-else
                  fit="cover"
                  round
                  width=".74rem"
                  height=".74rem"
                  :src="
                    reportList.avatar ||
                    'https://img.pandascore.live/config/pcIcon.png'
                  "
                />
                <div class="flex-center report_name">
                  <van-image
                    class="report_img"
                    width=".3rem"
                    height=".12rem"
                    :src="handLevelList(reportList.level)?.logo"
                  />
                  {{ reportList.userName }}
                </div>
                <!-- <template v-if="reportList.type !== 'VIRTUAL'"> -->
                <div class="report_text">
                  {{ $t("当场发言") }}：“{{ reportList.content }}”
                  <!-- ORDINARY普通用户 -->
                  <div
                    class="report_text_box flex-y-center flex-wrap"
                    v-if="
                      detail.chatroomUserRole === 'ORDINARY' &&
                      reportList.type !== 'VIRTUAL'
                    "
                  >
                    <div
                      :class="
                        speak === item.value
                          ? 'report_text_item report_text_item_active'
                          : 'report_text_item'
                      "
                      v-for="(item, index) in speakList"
                      :key="index"
                      @click="speakClick(item.value)"
                    >
                      {{ $t(item.name) }}
                    </div>
                  </div>
                </div>
                <div class="report_btns flex-center">
                  <!-- ADMIN 管理员 -->
                  <van-button
                    :class="
                      !chatroomInfo.allPlatforms
                        ? 'report_btn report_btn_right'
                        : 'report_btn report_btn_right report_btn_active'
                    "
                    plain
                    type="primary"
                    @click="
                      chatroomOperate(
                        'ALL_PLATFORMS',
                        reportList.id,
                        reportList.userId
                      )
                    "
                    v-if="
                      detail.chatroomUserRole === 'ADMIN' &&
                      reportList.type !== 'VIRTUAL'
                    "
                  >
                    {{
                      !chatroomInfo.allPlatforms
                        ? $t("禁止全平台发言")
                        : $t("解除全平台发言")
                    }}</van-button
                  >
                  <!-- ADMIN 管理员 ANCHOR主播 HOUSING_MANAGEMENT房管-->
                  <van-button
                    :class="
                      !chatroomInfo.broadcastRoom
                        ? 'report_btn report_btn_right'
                        : 'report_btn report_btn_right report_btn_active'
                    "
                    @click="
                      chatroomOperate(
                        'ROOM_PLATFORMS',
                        reportList.id,
                        reportList.userId
                      )
                    "
                    v-if="
                      (detail.chatroomUserRole === 'ADMIN' ||
                        detail.chatroomUserRole === 'ANCHOR' ||
                        detail.chatroomUserRole === 'HOUSING_MANAGEMENT') &&
                      reportList.type !== 'VIRTUAL'
                    "
                    plain
                    type="primary"
                    >{{
                      !chatroomInfo.broadcastRoom
                        ? $t("禁止本直播间发言")
                        : $t("解除本直播间发言")
                    }}</van-button
                  >
                  <!-- ADMIN管理员 HOUSING_MANAGEMENT房管 ANCHOR主播 -->
                  <van-button
                    class="report_btn report_btn_right"
                    @click="
                      chatroomOperate(
                        'DELETE_MESSAGE',
                        reportList.id,
                        reportList.userId
                      )
                    "
                    v-if="
                      detail.chatroomUserRole === 'ADMIN' ||
                      detail.chatroomUserRole === 'HOUSING_MANAGEMENT' ||
                      detail.chatroomUserRole === 'ANCHOR'
                    "
                    plain
                    type="primary"
                    >{{ $t("删除当前发言") }}</van-button
                  >
                  <!-- ANCHOR主播 -->
                  <van-button
                    @click="
                      chatroomOperate(
                        'HOUSING_MANAGEMENT',
                        reportList.id,
                        reportList.userId
                      )
                    "
                    v-if="detail.chatroomUserRole === 'ANCHOR'"
                    :class="
                      !chatroomInfo.housingManagement
                        ? 'report_btnget'
                        : 'report_btnget report_btnget_active'
                    "
                    plain
                    type="primary"
                    >{{
                      !chatroomInfo.housingManagement
                        ? $t("设置为房管")
                        : $t("解除房管")
                    }}</van-button
                  >
                  <!-- 举报 -->
                  <van-button
                    class="report_btn"
                    @click="
                      chatroomOperate(
                        'VIRTUAL',
                        reportList.id,
                        reportList.userId
                      )
                    "
                    v-if="reportList.type === 'VIRTUAL'"
                    plain
                    type="primary"
                    >{{ $t("举报") }}</van-button
                  >
                </div>
                <!-- ORDINARY普通用户 -->
                <van-button
                  class="report_btn_serious"
                  @click="
                    chatroomOperate('REPORT', reportList.id, reportList.userId)
                  "
                  v-if="
                    detail.chatroomUserRole === 'ORDINARY' &&
                    reportList.type !== 'VIRTUAL'
                  "
                  plain
                  type="primary"
                  >{{ $t("举报") }}</van-button
                >
                <!-- </template> -->
              </div>
            </van-popup>
            <!-- <div class="report-con" v-if="reportShow" @click="reportShow = false">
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
            </div> -->

            <van-popup
              round
              v-model:show="focus"
              position="bottom"
              safe-area-inset-bottom
              @close=""
              :overlay="false"
            >
              <div class="send flex-x-between">
                <van-field
                  v-model="content"
                  id="text"
                  rows="1"
                  ref="textarea"
                  autofocus
                  autosize
                  type="textarea"
                  class="send_area"
                  :placeholder="$t('我也来说两句…')"
                />
                <div
                  class="send_btn flex-center"
                  :class="{ active: content }"
                  @mousedown="handleSendMessage"
                >
                  {{ $t("发送") }}
                </div>
              </div>
            </van-popup>
            <div class="send-box" ref="sendBox">
              <img
                class="quick-send"
                @click="openQuick"
                :src="
                  lang == 'zh_CN'
                    ? 'https://img.pandascore.live/images/b0af4c53-95c8-45a2-95e1-6abe273ea222_122_76.png'
                    : 'https://img.pandascore.live/static/kuaijiefayan.png'
                "
                alt=""
              />
              <div
                ref="send"
                id="send"
                class="send_box flex-y-center"
                @click="focus = true"
                v-if="!focus"
              >
                <img
                  style="width: 0.13rem; margin-right: 0.04rem"
                  src="https://img.pandascore.live/images/49034759-3099-4f55-bb12-e04fd6441ae1_26_28.png"
                  alt=""
                />
                <span>{{ $t("我也来说两句…") }}</span>
              </div>
            </div>
            <van-popup
              v-model:show="quickPop"
              round
              position="bottom"
              :style="{ padding: '.12rem' }"
            >
              <div class="quick-tit">
                <div>
                  <img
                    class="quick-tit-icon"
                    :src="
                      lang == 'zh_CN'
                        ? 'https://img.pandascore.live/images/75c9ef8d-0733-4dc3-9b39-acd61446efbc_58_36.png'
                        : 'https://img.pandascore.live/static/kuaijiefayan.png'
                    "
                    alt=""
                  />
                  <span>{{ $t("快捷发言") }}</span>
                </div>
                <div @click="quickPop = false">
                  <img
                    class="quick-tit-down"
                    src="https://img.pandascore.live/images/d246e562-605a-46b8-9122-9f7709096f11_40_40.png"
                    alt=""
                  />
                </div>
              </div>
              <div class="quick-phrase">
                <span
                  v-for="(item, index) in quickList"
                  :key="index"
                  @click="pushTxt(item)"
                  >{{ item }}</span
                >
              </div>
            </van-popup>

            <div class="message-fix" v-if="!network">
              <div class="reconnect">{{ $t("正在重连…") }}</div>
            </div>

            <div class="message-fix" v-if="isMessage">
              <div class="message-bottom" @click="messageBottom">
                {{ $t("底部有新消息") }}
              </div>
            </div>
          </div>
        </van-tab>
      </van-tabs>
    </div>

    <!-- 圆角弹窗（底部） -->
    <van-popup
      v-model:show="showBottom"
      round
      position="bottom"
      :style="{ maxHeight: '40%', padding: '.24rem .25rem' }"
    >
      <div
        :class="
          detail.liveUrlFlv == item.liveUrlFlv
            ? 'high_definition high_definition_active'
            : 'high_definition'
        "
        v-for="(item, index) in detail.liveUrls"
        :key="index"
        @click="highDefinition(item)"
      >
        <div class="definition">{{ item.language }}</div>
      </div>
    </van-popup>
    <!-- 观看 -->
    <van-popup
      v-model:show="isWatch"
      round
      position="bottom"
      :style="{ maxHeight: '40%', padding: '.24rem .25rem' }"
    >
      <NuxtLink
        class="high_definition"
        :to="`/detail/${match_id}?game_id=${game_id}&liveType=${liveType}`"
      >
        <div class="definition">{{ $t("去其他信号源观看") }}</div>
      </NuxtLink>
    </van-popup>
    <!-- 主播预告 -->
    <div class="anchor_preview_conent" v-if="isAnchorPreview">
      <van-popup v-model:show="isAnchorPreview" round>
        <div class="anchor_preview">
          <img
            class="bg"
            src="https://img.pandascore.live/static/live_pre.png"
            alt=""
            srcset=""
          />
          <img
            class="anchor_img"
            src="https://img.pandascore.live/static/live_anchor.png"
          />
          <div class="anchor_title">{{ $t("主播预告") }}</div>
          <div class="anchor_name">
            {{ detail.content || t("主播暂未填写公告") }}
          </div>
          <van-button
            class="anchor_buttom"
            @click="goHomepage"
            size="small"
            round
            color="#000000"
            >{{ $t("去首页") }}</van-button
          >
          <img
            class="anchor_is"
            @click="isAnchorPreview = false"
            src="https://img.pandascore.live/static/live_is.png"
          />
        </div>
      </van-popup>
    </div>

    <!-- 主播送礼弹框 -->
    <van-popup
      v-model:show="isAnchor"
      round
      :style="{ minWidth: '90%', padding: '.24rem .18rem' }"
    >
      <div class="anchor">
        <div class="flex-x-between">
          <div class="userAvatar flex">
            <img alt="" :src="detail.userAvatar" />
            <div class="userName">
              <div>{{ detail.userName }}</div>
              <div class="userBrief">{{ detail.userBrief }}</div>
            </div>
          </div>
          <div
            :class="
              detail.isAttention
                ? 'follow flex-center follow_no'
                : 'follow flex-center'
            "
            @click="followUser"
          >
            <img
              src="https://img.pandascore.live/default/171506634956512828.jpg"
              alt=""
            />
            {{ detail.isAttention ? $t("已关注") : $t("关注") }}
          </div>
        </div>
        <div class="title" v-html="parseLinks(detail.brief)"></div>
        <div class="scrolling_text" v-html="detail.detailIntroduce"></div>
        <div class="flex-wrap flex anchor_img">
          <img
            v-for="(item, index) in detail.introduceImages"
            :key="index"
            alt=""
            :src="item"
          />
        </div>
      </div>
    </van-popup>
    <!-- 主播已切换直播内容 -->
    <van-popup
      v-model:show="isAnchorContent"
      round
      :style="{ padding: '.12rem .25rem' }"
      :close-on-click-overlay="false"
    >
      <div class="anchor_switched">
        <img
          src="https://img.pandascore.live/static/streaming_graphics.png"
          alt=""
          srcset=""
        />
        <div class="anchor_switched_conent">{{ $t("主播已切换直播内容") }}</div>
        <NuxtLink
          :to="`/live/${anchorContentObj.liveId}`"
          v-if="anchorContentObj.live === 2"
          target="_blank"
        >
          <div class="anchor_btn">{{ $t("去主播直播间") }}</div>
        </NuxtLink>
        <NuxtLink
          target="_blank"
          :to="`/detail/${anchorContentObj.chatroom_id}?game_id=${anchorContentObj.game_id}&liveType=2&liveId=${anchorContentObj.liveId}`"
          v-else
        >
          <div class="anchor_btn">{{ $t("去主播直播间") }}</div>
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
import { useWebSocket } from "@vueuse/core";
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
const menuList = ref([
  {
    title: t("聊天室"),
    type: "chat",
  },
  {
    title: t("主播"),
    type: "zhubo",
  },
]) as any;
const expertPlansList = ref([]) as any;
const liveRecordList = ref([]) as any;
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
const speakList = ref([
  {
    name: "发言不当",
    value: "IMPROPER_SPEECH",
  },
  {
    name: "人身攻击",
    value: "PERSONAL_ATTACK",
  },
  {
    name: "昵称违规",
    value: "NICKNAME_VIOLATION",
  },
  {
    name: "发布广告",
    value: "POST_AN_AD",
  },
  {
    name: "头像违规",
    value: "AVATAR_VIOLATION",
  },
  {
    name: "恶意刷屏",
    value: "MALICIOUS_SCREEN_SPAM",
  },
]);
const speak = ref("");
const chatroomInfo = ref({});

const chatList = ref([]) as any; //聊天室消息
const scrollDom = ref(null) as any;
const reportList = ref({}) as any;
const reportShow = ref(false);
const network = ref(true);
const focus = ref(false);
const quickPop = ref(false);
const content = ref("");
const lang = useCookie("lang");
// const abroadType = ref(lang.value == "zh_CN" ? "DOMESTIC" : "FOREIGN");
const abroadType = ref("DOMESTIC");

const isAnchor = ref(false);
const isMessage = ref(false);
const isDetail = ref(false);

const quickList = ref([
  t("66666"),
  t("牛哇牛哇！"),
  t("这波我服~"),
  t("一如既往的稳定"),
  t("打call打call！！"),
  t("兄弟们把🐂🍺打在公屏上"),
  t("勇敢牛牛，不怕困难"),
  t("必拿下！"),
]);

const config = useRuntimeConfig();
const titleBar = ref("");
const isAnchorPreview = ref(false);
const sdkUrl = config.public.NUXT_SDKURL as any;

const wsChat = ref({}) as any;
wsChat.value = useWebSocket(
  `${config.public.NUXT_JAVA_Chat}/chat?chatroom_id=${
    liveId.value
  }&game_id=0&token=${token.value || ""}&lan=${lang.value}`,
  {
    heartbeat: {
      message: JSON.stringify({
        op_type: 9,
      }),
      interval: 10000,
      pongTimeout: 10000,
    },
    onConnected: () => {
      console.log("<======chat连接成功======>");
    },
    onMessage: (ws, event) => {
      const { data, channel } = JSON.parse(event.data);
      // live：直播方式：1：比赛直播；2::自定义标签 (去主播直播间)
      // 主播已切换直播内容
      if (channel === "ANCHOR" && config.public.NUXT_TITLE == "熊猫比分") {
        isAnchorContent.value = true;
        anchorContentObj.value = data;
      }
      if (!data) return;
      // 聊天消息
      if (channel === "CHATROOM") {
        switch (data.code) {
          case 10001:
            showToast(t("请登录"));
            router.push("/login");;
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
              const isAtBottom =
                container.scrollHeight - container.scrollTop ===
                container.clientHeight;
              if (!isAtBottom && !content.value) {
                isMessage.value = true;
              } else {
                content.value = "";
                focus.value = false;
                nextTick(() => {
                  scrollDom.value[0].scrollTop =
                    scrollDom.value[0].scrollHeight;
                });
              }
            }
            break;
        }
      }
      // 礼物返回码
      if (channel === "REQUEST_GIFT") {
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
    },
  }
);

// 聊天室发送消息
const handleSendMessage = () => {
  if (!content.value) return false;
  if (!token.value) navigateTo("/login");
  const params = JSON.stringify({
    content: content.value,
    type: 1,
  });
  wsChat.value.send(params);
};
// 获取专家方案
const getExpertPlans = async () => {
  const { result, status } = await useRequest.get(
    `/java/expert_plan/getExpertPlans`,
    {
      matchId: match_id.value,
      gameId: game_id.value,
    }
  );
  if (status === "success") {
    expertPlansList.value = result;
    if (
      localStorage.getItem("config") &&
      localStorage.getItem("config").enableChat
    ) {
      const obj = {
        title: t("主播私聊"),
        url: `https://m.pandascore.live/salesmartly?url=${
          localStorage.getItem("config").chatUrl
        }`,
        type: 1,
      };
      menuList.value.splice(2, 0, obj);
    }
  }
};
// 换成链接
const parseLinks = (text: any) => {
  if (!text) return;
  const regex = /((www\.|http[s]?:\/\/)[^\s]+)/g; // 匹配以www、http或https开头的链接的正则表达式
  return text.replace(regex, (match: any) => {
    let url = match.startsWith("www") ? `http://${match}` : match; // 如果链接以www开头，则在前面加上"http://"
    return `<a href="${url}" style="color: #3270E7" target="_blank">${match}</a>`; // 用链接标签替换匹配到的链接
  });
};
// 去首页
const goHomepage = () => {
  router.push("/");
};
onMounted(() => {
  var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  var MAC = /macintosh|mac os x/i.test(navigator.userAgent) && !window.MSStream;
  windowUrl.value = window.location.href;
  // 父页面接收消息
  window.addEventListener("message", (event) => {
    if (event.data === "未登录") {
      router.push("/login");;
    }
  });
  if (!iOS && !MAC) {
    // Android 设备
    android.value = true;
  } else {
    ios.value = true;
  }

  // setTimeout(() => {
  //   nextTick(() => {
  //     if (scrollDom.value?.length > 0) {
  //       scrollDom.value[0].scrollTop = scrollDom.value[0].scrollHeight
  //     }
  //   });
  // }, 100);
});
const handleScroll = (e: any) => {
  const container = scrollDom.value[0];
  if (!container) return;
  const isAtBottom =
    container.scrollHeight - container.scrollTop === container.clientHeight;
  if (isAtBottom) {
    isMessage.value = false;
    // 这里可以触发加载更多数据或其他逻辑
  }
};

const init = async () => {
  const { result, status } = await useRequest.get(`/java/V2/live/detail`, {
    roomId: liveId.value,
  });
  loading.value = false;
  if (status === "success") {
    useHead({
      title: result.title,
    });
    titleBar.value = result.title;
    detail.value = result;
    chatroomSpeech();

    if (detail.value.match) {
      match_id.value = detail.value.match.matchId;
      game_id.value = detail.value.match.gameId;
      if (match_id.value && game_id.value) {
        // 电竞
        const menuListGame = ref([
          {
            title: t("聊天室"),
            type: "chat",
          },
          {
            title: t("主播"),
            type: "zhubo",
          },
          {
            title: t("数据"),
            url: `${sdkUrl}/m/detail?match_id=${match_id.value}&game_id=${game_id.value}&lang=${lang.value}`,
            type: 1,
          },
          {
            title: t("前瞻"),
            url: `${sdkUrl}/m/analysis?match_id=${match_id.value}&game_id=${game_id.value}&lang=${lang.value}`,
            type: 1,
          },
          { title: t("专家数据"), url: "", type: 2 },
        ]);
        // 篮球足球
        const menuListSport = ref([
          {
            title: t("聊天室"),
            type: "chat",
          },
          {
            title: t("主播"),
            type: "zhubo",
          },
          {
            title: t("数据"),
            url: `${sdkUrl}/m/detail/s?match_id=${match_id.value}&sport_id=${game_id.value}&lang=${lang.value}`,
            type: 1,
          },
          {
            title: t("前瞻"),
            url: `${sdkUrl}/prospect/${
              game_id.value == 201
                ? "prospectBasketball"
                : game_id.value == 202
                ? "prospectFootball"
                : ""
            }/?matchId=${match_id.value}&sportId=${game_id.value}&lang=${
              lang.value
            }`,
            type: 1,
          },
          {
            title: t("指数"),
            url: `${sdkUrl}/exponent/exponentList?matchId=${match_id.value}&sportId=${game_id.value}&lang=${lang.value}`,
            type: 1,
          },

          { title: t("专家数据"), url: "", type: 2 },
          {
            title: t("情报资讯"),
            url: `${sdkUrl}/m/intelligence?match_id=${match_id.value}&sport_id=${game_id.value}&lang=${lang.value}`,
            type: 1,
          },
        ]);
        // 小球
        const menuListSportOther = ref([
          // detail现在这里拿不到
          {
            title: t("聊天室"),
            type: "chat",
          },
          {
            title: t("主播"),
            type: "zhubo",
          },
          {
            title: t("数据"),
            url: `${sdkUrl}/m/detail/s?match_id=${match_id.value}&sport_id=${game_id.value}&lang=${lang.value}`,
            type: 1,
          },
        ]);
        // 小球
        const menuListSportNO = ref([
          // detail现在这里拿不到
          {
            title: t("聊天室"),
            type: "chat",
          },
          {
            title: t("主播"),
            type: "zhubo",
          },
        ]);
        // 篮球足球
        if (game_id.value == 201 || game_id.value == 202) {
          if (game_id.value == 201) {
            let obj = {
              title: t("统计"),
              url: `${sdkUrl}/m/detail/s2?match_id=${match_id.value}&sport_id=${game_id.value}&lang=${lang.value}`,
              type: 1,
            };
            menuListSport.value.splice(menuListSport.value.length - 4, 0, obj);
          }
          if (game_id.value == 202) {
            let obj = {
              title: t("阵容"),
              url: `${sdkUrl}/m/battle?match_id=${match_id.value}&sport_id=${game_id.value}&lang=${lang.value}`,
              type: 1,
            };
            menuListSport.value.splice(menuListSport.value.length - 4, 0, obj);
          }
          menuList.value = menuListSport.value;
        }

        if (
          game_id.value == 5 ||
          game_id.value == 6 ||
          game_id.value == 8 ||
          game_id.value == 16 ||
          game_id.value == 24 ||
          game_id.value == 25 ||
          game_id.value == 26
        ) {
          menuList.value = menuListSportNO.value;
        } else {
          // 电竞
          if (game_id.value === 14) {
            menuList.value = [
              {
                title: t("聊天室"),
                type: "chat",
              },
              {
                title: t("数据"),
                url: `${sdkUrl}/valorant?match_id=${match_id.value}`,
                type: 1,
              },
              {
                title: t("前瞻"),
                url: `${sdkUrl}/valorant/analysis?match_id=${match_id.value}`,
                type: 1,
              },
            ];
          } else if (game_id.value < 200) {
            menuList.value = menuListGame.value;
          } else if (game_id.value > 202) {
            menuList.value = menuListSportOther.value;
          }
        }
      }

      getExpertPlans();
    }

    // 获取当前时
    if (
      detail.value.anchorMessage &&
      detail.value.anchorMessage.reservationTime
    ) {
      const moment = dayjs().format("YYYY-MM-DD HH:mm:ss");
      const deadline = dayjs.unix(detail.value.anchorMessage.reservationTime); // 将10位时间戳转换为 moment 对象
      const timeLeft = deadline.diff(moment); // 计算剩余时间
      detail.value.timeLeft = timeLeft;
    }

    if (!detail.value.anchorMessage) {
      isAnchorPreview.value = true;
    }
    if (token.value) {
      userGold();
    }
  } else {
    isDetail.value = true;
  }
};
const chatInfo = ref({}) as any;
const getRoom = async () => {
  const { result, status } = await useRequest.get(
    `/java/app/getProclamation`,
    {}
  );
  if (status === "success") {
    chatInfo.value = result;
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
    router.push("/login");;
  } else {
    const { status } = await useRequest.get(`/java/user/followUser`, {
      isFollow: detail.value.isAttention ? false : true,
      userId: detail.value.userId,
    });
    if (status === "success") {
      showToast(
        !detail.value.isAttention ? t("关注成功！") : t("取消关注成功！")
      );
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
};
// 赠送
const giveGift = (item: any) => {
  if (!token.value) navigateTo("/login");

  let params = JSON.stringify({ type: 2, giftId: item.id });
  if (wsChat.value.status === "OPEN") {
    wsChat.value.send(params);
    userGold();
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
  // showLive.value = true;
  detail.value.liveUrl = item.liveUrl;
  detail.value.liveUrlFlv = item.liveUrlFlv;
  showBottom.value = false;
};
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
};

onBeforeRouteLeave(() => {
  clearInterval(intervalId.value);
});
const handleBackClick = () => {
  // 取消定时器
  clearInterval(intervalId.value);
  if (liveId.value && Number(liveId.value) != 0) {
    if (history.state.back) {
      history.back();
    } else {
      router.replace("/");
    }
    return;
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
const intervalId = ref();

const reportDetele = async () => {
  const { result, status } = await useRequest.get("/java/chatroom/delete", {
    gameId: reportList.value.id,
  });
  if (status === "success") {
    handleChat();
  }
};
const reportBtn = () => {
  showToast(t("已收到举报，我们会尽快处理"));
};
const openQuick = () => {
  if (!token.value) {
    navigateTo("/login");
  } else {
    quickPop.value = !quickPop.value;
  }
};

const openReportBtn = async (item: any) => {
  if (!userInfo.value) {
    router.push("/login");;
    return;
  }
  if (!item.userId) {
    return;
  }
  if (item.content === "来了") {
    return;
  }
  // detail.value.chatroomUserRole === 'ADMIN' || detail.value.chatroomUserRole === 'ANCHOR' || detail.value.chatroomUserRole === 'HOUSING_MANAGEMENT'
  if (item.type !== "VIRTUAL") {
    const { result, status } = await useRequest.get("/java/chatroom/userInfo", {
      gameId: 0,
      userId: item.userId,
      chatroomId: liveId.value,
    });
    if (status === "success") {
      chatroomInfo.value = result;
      reportList.value = item;
      reportShow.value = true;
    }
  } else {
    reportList.value = item;
    reportShow.value = true;
  }
};

const pushTxt = (item: any) => {
  content.value = item;
  quickPop.value = false;
  handleSendMessage();
};

const handleChat = async () => {
  const { result, status } = await useRequest.get("/java/chatroom/v2/list", {
    matchId: match_id.value,
    gameId: 0,
    chatroomId: liveId.value,
  });
  if (status === "success") {
    // console.log(result)
    chatList.value = result;
    nextTick(() => {
      scrollDom.value[0].scrollTop = scrollDom.value[0].scrollHeight;
    });
  }
};
// const getViewStyle = async () => {
//   const { result, status } = await useRequest.post("/java/getViewStyle", {
//     matchId: match_id.value,
//     gameId: game_id.value,
//     liveId: liveId.value ? liveId.value : null,
//   });
//   if (status === "success") {
//     viewStyle.value = result
//   }
// }
const handleGold = () => {
  const type =
    detail.value.anchorMessage.payType === "DIAMOND" ? t("钻石") : t("金币");
  showConfirmDialog({
    title: t("确认"),
    confirmButtonText: t("确认"),
    cancelButtonText: t("取消"),
    message:
      t("需要解锁之后可以观看直播,点击确认按钮之后将花费") +
      detail.value.anchorMessage.gold +
      type +
      t("解锁该直播间"),
  }).then(() => {
    goldAnchor();
  });
};
// 解锁主播直播
const goldAnchor = async () => {
  if (!userInfo.value) {
    router.push("/login");;
  } else {
    const { status } = await useRequest.post(
      "/java/orderpay/match/pay/liveUnlock",
      {
        matchId: match_id.value,
        liveId: detail.value.anchorMessage.anchorLiveId,
        gameId: game_id.value,
        unlockType: "anchor",
      }
    );
    if (status == "success") {
      detail.value.anchorMessage.hasPay = true;
      detail.value.anchorMessage.viewStyle = 1;
    }
  }
};
// 操作聊天室消息
const chatroomOperate = async (
  operateType: any,
  messageId: any,
  userId: any
) => {
  if (operateType === "VIRTUAL") {
    showToast(t("已收到举报，我们会尽快处理"));
    return;
  }
  const operate =
    operateType === "ALL_PLATFORMS"
      ? !chatroomInfo.value.allPlatforms
      : operateType === "ROOM_PLATFORMS"
      ? !chatroomInfo.value.broadcastRoom
      : operateType === "HOUSING_MANAGEMENT"
      ? !chatroomInfo.value.housingManagement
      : null;
  const { status } = await useRequest.post("/java/chatroom/operate", {
    chatroomId: Number(liveId.value),
    gameId: 0,
    operateType,
    operate: operate,
    messageId,
    reportType: speak.value || null,
    userId,
  });
  if (status === "success") {
    showToast(speak.value ? t("已收到举报，我们会尽快处理") : t("操作成功"));
    // handleChat();
    reportShow.value = false;
    speak.value = "";
    if (operateType === "DELETE_MESSAGE") {
      handleChat();
    }
  }
};
const speakClick = (item: any) => {
  speak.value = item;
};
const isEndRecord = ref(false);
const pageIndexRecord = ref(1);
const liveLoading = ref(true);
const getLiveRecord = async () => {
  const { result, status } = await useRequest.get("/java/liveRecord", {
    size: 10,
    pageIndex: pageIndexRecord.value,
    roomId: liveId.value,
  });
  if (status === "success") {
    liveLoading.value = false;
    liveRecordList.value = liveRecordList.value.concat(result.records);
    if (liveRecordList.value.length === result.total) {
      isEndRecord.value = true;
    }
  }
};
const handleliveRecord = () => {
  pageIndexRecord.value = pageIndexRecord.value + 1;
  getLiveRecord();
};
const playLiveRecordUrl = ref("");
const playLiveRecord = (url: any) => {
  playLiveRecordUrl.value = url;
};
// 游戏ID查询快捷发言
const chatroomSpeech = async () => {
  const { result, status } = await useRequest.get(
    `/java/live/getChatroomSpeech`,
    {
      types: !detail.value.match ? "CUSTOMTAG" : "GAMEORSPORT",
      abroadType: abroadType.value,
      gameId:
        detail.value.anchorMessage && detail.value.anchorMessage.customTagsId
          ? detail.value.anchorMessage.customTagsId
          : detail.value.match.gameId,
    }
  );
  if (status === "success") {
    quickList.value = result;
  }
};
onUnmounted(() => {
  clearTimeout(intervalId.value);
  intervalId.value = [];
  wsChat.value.close();
});

// getSEOConfig();
// if (localStorage.getItem('config').enableChat) {
//   const obj = {
//     title: t("主播私聊"),
//     url: `https://m.pandascore.live/salesmartly?url=${result.chatUrl}`,
//     type: 1,
//   }
//   menuList.value.push(obj)
// }
init();
getGiftList();
// getViewStyle();
handleChat();
getRoom();
getLiveRecord();

onBeforeUnmount(() => {
  wsChat.value.close();
});
// onUpdated(() => {
//   nextTick(() => {
//     if (scrollDom?.value) {
//       scrollDom.value[0].scrollTop = scrollDom.value[0].getBoundingClientRect().top;
//     }
//   });
// });
</script>
<style lang="less" scoped>
:deep(.van-step--vertical:not(:last-child):after) {
  border: none !important;
}

.return_streaming {
  width: 0.68rem;
  height: 0.26rem;
  background-color: rgba(0, 0, 0, 0.4);
  border-radius: 0.14rem;
  text-align: center;
  line-height: 0.26rem;
  font-weight: 400;
  font-size: 0.12rem;
  color: #ffffff;
  font-style: normal;
  position: fixed;
  bottom: 0.2rem;
  right: 0.2rem;
  z-index: 9999;

  img {
    width: 0.12rem;
    height: 0.12rem;
    margin-left: 0.02rem;
  }
}

.empty {
  margin-top: 0.3rem !important;
}

.play_page {
  .play_steps {
    .play_steps_pos {
      position: relative;
      width: 1.8rem;
      height: 1.02rem;
      border-radius: 0.04rem;
      margin-top: 0.08rem;

      .play_steps_duration {
        width: 0.64rem;
        height: 0.24rem;
        background: linear-gradient(
          270deg,
          rgba(0, 0, 0, 0.65) 0%,
          rgba(0, 0, 0, 0) 100%
        );
        border-radius: 0 0 0.04rem 0p;
        font-weight: 400;
        font-size: 0.12rem;
        color: #ffffff;
        line-height: 0.24rem;
        text-align: center;
        font-style: normal;
        position: absolute;
        bottom: 0;
        right: 0;
      }
    }

    .play_steps_text {
      font-weight: 400;
      font-size: 0.12rem;
      color: #550cec;
      line-height: 0.17rem;
      text-align: left;
      font-style: normal;
    }

    .play_steps_img {
      border-radius: 0.04rem;
    }

    margin-left: -0.1rem;
  }

  .play_title {
    font-weight: 600;
    font-size: 0.14rem;
    color: #000000;
    line-height: 0.2rem;
    text-align: left;
    font-style: normal;
    margin-top: 0.2rem;

    span {
      margin-left: 0.06rem;
    }
  }

  .play_box {
    .play_details {
      margin-top: 0.14rem;
      font-weight: 400;
      font-size: 0.12rem;
      color: #666666;
      line-height: 0.17rem;
      text-align: left;
      font-style: normal;
    }

    .play_text {
      margin-top: 0.28rem;
      font-weight: 600;
      font-size: 0.14rem;
      color: #000000;
      line-height: 0.2rem;
      text-align: left;
    }

    .play_btn {
      // width: 58px;
      height: 0.24rem;
      background: #000000;
      border-radius: 0.12rem;
      font-weight: 600;
      font-size: 0.12rem;
      color: #ffffff;
      line-height: 0.17rem;
    }

    .play_left {
      margin-left: 0.1rem;

      .paly_num {
        margin-top: 0.03rem;
        font-weight: 400;
        font-size: 0.12rem;
        color: #666666;
        line-height: 0.17rem;
        font-style: normal;
      }

      .plat_name {
        font-weight: 600;
        font-size: 0.14rem;
        color: #333333;
        line-height: 0.2rem;

        span {
          padding-left: 0.06rem;
        }
      }
    }

    padding: 0.16rem 0.1rem;
    background: #f4f4f4;
    border-radius: 0.08rem;
  }

  padding: 0.15rem 0.1rem;
}

.report_show {
  padding: 0.2rem 0.12rem;
  text-align: center;

  .report_btn_serious {
    width: 2.66rem;
    height: 0.34rem;
    background: #ee3434;
    border-radius: 0.04rem;
    font-weight: 400;
    font-size: 0.12rem;
    color: #ffffff;
    border: none;
    // margin-top: .1rem;
  }

  .report_btns {
    margin-top: 0.24rem;

    .report_btnget_active {
      background: #ee3434 !important;
      color: #fff !important;
    }

    .report_btnget {
      // width: 110px;
      // height: 34px;
      background: #000000;
      border-radius: 0.04rem;
      font-weight: 400;
      font-size: 0.12rem;
      color: #ffffff;
      border: none;
    }

    .report_btn_active {
      background: #dff0e1 !important;
      color: #1eb625 !important;
    }

    .report_btn_right {
      margin-right: 0.04rem;
    }

    .report_btn {
      // width: 110px;
      // height: 34px;
      background: #fadddd;
      border-radius: 0.04rem;
      font-weight: 400;
      font-size: 0.12rem;
      color: #ee3434;
      border: none;
    }
  }

  .report_text {
    .report_text_box {
      border-top: 1px solid #e3e1e1;
      // padding-top: .14rem;
      margin-top: 0.14rem;

      .report_text_item_active {
        background: #fadddd !important;
        color: #ee3434 !important;
      }

      .report_text_item {
        margin-top: 0.1rem;
        margin-right: 0.1rem;
        width: fit-content;
        background: #ffffff;
        border-radius: 0.15rem;
        font-weight: 400;
        font-size: 0.12rem;
        color: #000000;
        line-height: 0.17rem;
        padding: 0.07rem 0.22rem;
      }
    }

    background: #f5f5f5;
    border-radius: 0.12rem;
    font-weight: 600;
    font-size: 0.14rem;
    color: #000000;
    line-height: 22px;
    padding: 0.11rem 0.14rem;
    margin-top: 0.1rem;
  }

  .report_name {
    margin-top: 0.1rem;
    font-weight: 400;
    font-size: 14px;
    color: #000000;
    line-height: 22px;
  }

  .report_img {
    margin-right: 0.06rem;
  }
}

.notice_box {
  width: 100%;
  height: 100%;
  position: relative;

  .notice_title {
    font-weight: 400;
    font-size: 0.12rem;
    color: #ffffff;
    height: 100%;
    padding-top: 0.1rem;
    padding-left: 0.2rem;
  }

  .live_notice {
    position: absolute;
    width: 2.77rem;
    height: 0.65rem;
    top: 50%;
    left: 50%;
    z-index: -1;
    transform: translate(-50%, -50%);
  }

  .live_notice_bg {
    position: absolute;
    top: 0;
    left: 0;
    z-index: -2;
  }
}

:deep(.van-nav-bar__title) {
  margin: 0;
  margin-left: 0.6rem;
}

.custom_live_item {
  margin-left: 0.07rem;
  background: #f1f1f1;
  border-radius: 0.2rem;
  font-weight: 400;
  font-size: 0.12rem;
  color: #ec5151;
  padding: 0.01rem 0.07rem;
  text-align: center;

  img {
    width: 0.1rem;
    height: 0.1rem;
    margin-right: 0.04rem;
  }
}

.no_math {
  width: 100%;
  height: 100vh;
  background: #f6f6f6;
  text-align: center;
  position: absolute;
  top: 0;
  left: 0;

  .no_math_buttom {
    width: 0.86rem;
    height: 0.32rem;
    border-radius: 0.16rem;
    margin: 0.22rem auto 0;
  }

  .no_math_text {
    margin-top: 0.02rem;
    font-weight: 400;
    font-size: 0.12rem;
    color: #bfbfbf;
    line-height: 0.17rem;
    text-align: center;
  }

  .no_math_img {
    width: 1.19rem;
    height: 1.19rem;
    margin: auto;
  }
}

.anchor_preview_conent {
  :deep(.van-popup) {
    overflow-y: visible !important;
  }

  .anchor_preview {
    .anchor_title {
      font-weight: 600;
      font-size: 0.16rem;
      color: #303133;
      line-height: 0.22rem;
      text-align: center;
      margin-bottom: 0.1rem;
    }

    .anchor_name {
      width: 2.27rem;
      font-weight: 400;
      font-size: 0.12rem;
      color: #666666;
      line-height: 0.17rem;
      text-align: center;
      font-style: normal;
      margin: auto;
    }

    padding-top: 1.62rem;
    position: relative;
    width: 2.75rem;
    height: 3.22rem;

    .anchor_is {
      width: 0.34rem;
      position: absolute;
      bottom: -0.6rem;
      left: 50%;
      transform: translateX(-50%);
    }

    .anchor_buttom {
      width: 0.94rem;
      position: absolute;
      bottom: 0.21rem;
      left: 50%;
      transform: translateX(-50%);
    }

    .anchor_img {
      top: -0.32rem;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      width: 1.45rem;
      height: 1.56rem;
      z-index: 3000;
    }

    .bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      z-index: -1;
    }
  }
}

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
    margin: 0 0.07rem;
    font-weight: 500;
    font-size: 0.14rem;
    color: #ffffff;
    line-height: 0.2rem;
  }

  .block {
    display: inline-block;
    // width: 22px;
    width: 0.46rem;
    height: 0.36rem;
    background: #efefef;
    border-radius: 0.06rem;
    font-weight: 600;
    font-size: 0.18rem;
    color: #5b0ff3;
    line-height: 0.36rem;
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
    background: #ffffff !important;
    border: 0.01rem solid #efefef;
    color: #000000 !important;
  }

  .anchor_btn {
    width: 1.4rem;
    height: 0.34rem;
    background: #aa99f6;
    border-radius: 0.17rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 0.14rem;
    color: #ffffff;
    line-height: 0.34rem;
    text-align: center;
    font-style: normal;
    margin: 0 auto 0.14rem;
  }

  .anchor_switched_conent {
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 0.16rem;
    color: #000000;
    line-height: 0.22rem;
    margin: 0.04rem 0 0.19rem 0;
    font-style: normal;
  }
}

.close_anchor {
  width: 0.3rem;
  height: 0.3rem;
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
    margin-top: 0.14rem;

    img:nth-child(3n) {
      margin-right: 0;
    }

    img {
      width: 1rem;
      height: 1rem;
      border-radius: 0.06rem;
      margin-right: 0.03rem;
      margin-bottom: 0.03rem;
      object-fit: cover;
    }
  }

  .scrolling_text {
    font-weight: 400;
    font-size: 0.14rem;
    color: #666666;
    line-height: 0.2rem;
    text-align: left;
    font-style: normal;
    margin-top: 0.12rem;
    height: 1rem;
    /* 设置容器高度 */
    overflow-y: scroll;

    /* 开启竖向滚动条 */
    :deep(a) {
      color: #00aafb;
    }
  }

  .title {
    margin-top: 0.36rem;
    font-weight: 600;
    font-size: 0.16rem;
    color: #000000;
    line-height: 0.22rem;
    text-align: left;
    font-style: normal;

    :deep(a) {
      color: #00aafb;
    }
  }

  .follow_no {
    background: #ccc !important;
  }

  .follow {
    img {
      width: 0.1rem;
      height: 0.1rem;
      margin-right: 0.04rem;
    }

    // width: .94rem;
    padding: 0.1rem;
    height: 0.28rem;
    background: #5e2aff;
    border-radius: 0.12rem;
    font-weight: 600;
    font-size: 0.12rem;
    color: #ffffff;
    line-height: 0.28rem;
    text-align: left;
    font-style: normal;
    text-align: center;
  }

  .userAvatar {
    flex: 1;

    .userName {
      font-weight: 600;
      font-size: 0.16rem;
      color: #000000;
      line-height: 0.22rem;
      text-align: left;
      font-style: normal;
      margin-left: 0.12rem;

      .userBrief {
        font-weight: 400;
        font-size: 0.12rem;
        color: #000000;
        line-height: 0.17rem;
        text-align: left;
        font-style: normal;
        margin-top: 0.04rem;
      }
    }

    img {
      width: 0.44rem;
      height: 0.44rem;
      border-radius: 0.06rem;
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
    width: 0.88rem;
    text-align: center;
    line-height: 0.24rem;
    height: 0.24rem;
    background: #ffffff;
    border-radius: 0.12rem;
    font-weight: 400;
    font-size: 0.12rem;
    color: #000000;
    font-style: normal;
    margin: 0.08rem auto 0;
  }

  .title {
    font-weight: 400;
    font-size: 0.12rem;
    color: #ffffff;
    line-height: 0.17rem;
    font-style: normal;
    margin-top: 0.04rem;
  }

  .noLive {
    width: 0.92rem;
    height: 0.82rem;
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

    img {
      width: 0.2rem;
      height: 0.2rem;
      margin-right: 0.04rem;
    }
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
      margin-right: 0.05rem;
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
      background: #14191e;
      border-radius: 0.04rem;
      font-size: 0.12rem;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      color: #ffffff;
      // line-height: .22rem;
      // margin: 0 .07rem;
      text-align: center;
      justify-content: center;
    }
  }

  .team_name {
    font-size: 0.12rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #303133;
    line-height: 0.17rem;
  }

  .team_icon {
    width: 0.26rem;
    height: 0.26rem;
  }

  .startTime {
    width: 0.35rem;
    height: 0.2rem;
    font-size: 0.14rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    color: #303133;
    line-height: 0.2rem;
  }

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.12rem 0;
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
      background: url("https://img.pandascore.live/static/S2VcY7zK8cjI9mVjxaqsq_750_580.png")
        no-repeat;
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
  height: 0.44rem;
  background: #f7f7f7;
  border-radius: 0.04rem;
  line-height: 0.44rem;
  text-align: center;
  font-size: 0.14rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 600;
  color: #000000;
  margin-bottom: 0.12rem;
}

.anchorRoom_box_bottom {
  margin-bottom: 0.1rem !important;
}

.anchorRoom_box {
  display: flex;
  align-items: center;
  white-space: nowrap;
  width: 500px;
  overflow-x: auto;
  margin: 0.1rem 0 0 0.12rem;

  .anchorRoom {
    // width: 1rem;
    height: 0.42rem;
    background: #ffffff;
    border-radius: 0.04rem;
    border: 0.01rem solid #ebebeb;
    padding: 0.06rem;
    display: flex;
    align-items: center;
    margin-right: 0.1rem;

    .anchor_left {
      margin-left: 0.06rem;

      .rem {
        img {
          width: 0.1rem;
          height: 0.1rem;
          margin-right: 0.02rem;
        }

        display: flex;
        align-items: center;
        font-size: 0.08rem;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        color: #000000;
        line-height: 0.11rem;
        margin-top: 0.04rem;
      }

      .name {
        font-size: 0.12rem;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        color: #000000;
        line-height: 0.14rem;
        width: 0.7rem;
      }
    }

    .anchor {
      width: 0.3rem;
      height: 0.3rem;
      border-radius: 0.04rem;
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
    right: 0.14rem;
    top: 0.14rem;
    z-index: 999;
    width: 0.18rem;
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

      > div {
        background: rgba(48, 48, 51, 0.5);
        padding: 0.02rem 0.18rem;
        position: relative;
      }

      > div:before {
        content: "";
        position: absolute;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 1px;
        height: 8px;
        background: rgba(255, 255, 255, 0.4);
      }

      > div:first-child {
        border-top-left-radius: 20rem;
        border-bottom-left-radius: 20rem;
        overflow: hidden;
      }

      > div:last-child {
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
    background: url(https://img.pandascore.live/default/170900262535768935.jpg)
      center center no-repeat;
    background-size: 100% 100%;
    color: #fff;
  }

  .container_top.bg201 {
    background: url(https://img.pandascore.live/default/170900216043708791.jpg)
      center center no-repeat;
    background-size: 100% 100%;
    color: #fff;
  }

  .gift_con_conent {
    width: 3.61rem;
    // height: 1.26rem;
    background: url("https://img.pandascore.live/default/171506348779073521.jpg")
      center center no-repeat;
    background-size: 100% 100%;
    margin: 0.06rem auto;
    padding: 0.12rem;
  }

  .gift_con {
    width: 3.61rem;
    height: 0.48rem;
    background: url("https://img.pandascore.live/default/170182892133771177.jpg")
      center center no-repeat;
    background-size: 100% 100%;
    margin: 0.06rem auto;
    padding-left: 0.12rem;
    padding-right: 0.15rem;
  }

  .gift_conent {
    width: 100%;
    height: 0.28rem;
    line-height: 0.28rem;
    background: #373c43;
    border-radius: 0.06rem;
    // padding: .05rem .15rem .12rem .1rem;
    font-weight: 400;
    font-size: 0.12rem;
    color: #ffffff;
    // line-height: .17rem;
    margin-top: 0.1rem;
    position: relative;

    .gift_text {
      width: 85%;
      padding: 0 0.1rem;
    }

    .gift_moent {
      // position: absolute;
      // right: .15rem;
      // bottom: .12rem;
      font-weight: 400;
      font-size: 0.12rem;
      color: #fff;
      // line-height: .17rem;
      font-style: normal;
      align-items: center;
      justify-content: flex-end;

      img {
        width: 0.08rem;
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

    .userId {
      span {
        width: 0.01rem;
        height: 0.08rem;
        background: #ffffff;
        border-radius: 0.01rem;
        opacity: 0.5;
        margin: 0 0.15rem;
      }

      img {
        width: 0.1rem;
        height: 0.1rem;
        margin-right: 0.04rem;
      }

      font-weight: 400;
      font-size: 0.12rem;
      color: #ffffff;
    }

    .name_span {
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
      padding: 0 0.07rem;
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
    color: #ccc;
    text-align: center;
    font-size: 0.13rem;

    img {
      height: 1.07rem;
      margin: 0.3rem auto 0.1rem;
      text-align: center;
      width: 1.32rem;
    }
  }
}

// 聊天室
.reconnect-room {
  font-size: 0.12rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  color: #ffaf14;
  line-height: 0.17rem;
  margin-top: 0.04rem;
}

.welcome {
  font-size: 0.12rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  color: #ffaf14;
  line-height: 0.17rem;
  padding: 0 0.14rem;

  .connecting {
    margin-top: 0.04rem;
  }

  .connection-successful {
    margin-top: 0.04rem;
    margin-bottom: 0.1rem;
  }

  .welcome_title {
    margin-top: 0.08rem;
    display: flex;
    position: relative;

    p {
      text-indent: 0.16rem;
    }

    img {
      width: 0.12rem;
      height: 0.12rem;
      position: absolute;
      top: 0.02rem;
      left: 0;
    }
  }
}

.advertisement {
  img {
    width: 0.12rem;
    height: 0.12rem;
    margin-right: 0.03rem;
    margin-left: 0.18rem;
  }

  display: flex;
  align-items: center;
  width: 100%;
  height: 0.3rem;
  background: #fff9e5;
  font-size: 0.12rem;
  font-weight: 400;
  color: #816f5e;
}

.message-fix {
  position: fixed;
  bottom: 0.55rem;
  left: 50%;
  transform: translateX(-50%);

  .reconnect {
    width: 1.22rem;
    height: 0.36rem;
    background: #f0a20c;
    border-radius: 0.2rem;
    font-size: 0.14rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #ffffff;
    line-height: 0.36rem;
    text-align: center;
  }

  .message-bottom {
    width: 1rem;
    height: 0.3rem;
    background: #f21d1d;
    border-radius: 0.2rem;
    font-size: 0.12rem;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    color: #ffffff;
    line-height: 0.3rem;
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
    // padding: 0 0.18rem;
    font-size: 0.12rem;
    padding-bottom: 0.5rem;
    background-color: #f0f2f5;

    .level-img {
      height: 0.14rem;
      display: inline-block;
      margin-right: 0.04rem;
    }

    .vip {
      width: 0.16rem;
      display: inline-block;
    }

    .chatItem_content {
      background: #ece3dd;
    }

    .chatItem_userId {
      background: #f1e8f6;
    }

    .chatItem {
      padding: 0.07rem 0.14rem 0.08rem 0.14rem;

      .vip {
        width: 0.4rem;
        height: 0.13rem;
        margin-right: 0.02rem;
      }

      .honorable {
        color: #d37b2f;
        margin-right: 0.02rem;
      }

      .chatName_hasFictitious {
        color: #ee0b0b !important;
      }

      .chatName_vip {
        color: #000000 !important;
      }

      .chatName_level_1 {
        color: #3270e7 !important;
      }

      .chatName_level_2 {
        color: #d37b2f !important;
      }

      .chatName {
        color: #bfc2cc;
        font-size: 0.12rem;
        font-weight: 400;
        line-height: 0.17rem;
        // margin-left: .08rem;
      }

      .chatContent-left {
        font-size: 0.12rem;
        font-weight: 400;
        color: #d37b2f;
        line-height: 0.17rem;
      }

      .chatContent-coming {
        color: #666666 !important;
        margin-left: 0.03rem;
      }

      .chatContent-color {
        color: #d37b2f !important;
      }

      .chatContent_li {
        // background: #F1E8F6;
        font-weight: 400;
        font-size: 0.12rem;
        color: #ff1ffa;
        line-height: 0.17rem;
        // padding: .06rem
      }

      .chatContent {
        font-size: 0.12rem;
        font-weight: 400;
        color: #000000;
        line-height: 0.17rem;
        margin-left: 0.04rem;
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
