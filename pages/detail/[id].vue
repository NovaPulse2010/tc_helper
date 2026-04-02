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
        <div @click="showBottomCourseClick" class="flex items-center">
          <!-- {{ game_id > 200 ? detail.leagueName : detail.seriesName }} -->
          {{ detail.leagueName || detail.seriesName }}
          <img
            class="title_img"
            src="https://img.pandascore.live/default/170375859692091024.jpg"
            alt=""
            srcset=""
          />
        </div>
      </template>
    </van-nav-bar>
    <!-- <img
      class="attention_icon"
      @click.stop="handleAttention(detail)"
      :src="
        detail.isAttention
          ? 'https://img.pandascore.live/static/uff_zg8pSWdZm3OcfkGrt_48_45.png'
          : 'https://img.pandascore.live/static/9Evl0PRrKwJqvshfTybDn_48_45.png'
      "
      alt=""
    /> -->

    <div style="height: 2.19rem">
      <div v-if="showAnmite" class="animations_box">
        <!-- 体育动画 -->
        <template v-if="game_id > 200">
          <div class="live_loading flex-center" v-if="liveLoading">
            <img :src="liveLoading" alt="" srcset="" />
          </div>
          <template v-else>
            <iframe
              :src="`${animationsUrl}`"
              allowfullscreen="allowfullscreen"
              webkitallowfullscreen="true"
              mozallowfullscreen="true"
              width="100%"
              height="100%"
              frameborder="0"
            ></iframe>
          </template>
        </template>
        <!-- 电竞动画 -->
        <iframe
          v-else
          :src="`${sdkUrl}/m/live?game_id=${game_id}&match_id=${match_id}`"
          allowfullscreen="allowfullscreen"
          webkitallowfullscreen="true"
          mozallowfullscreen="true"
          width="100%"
          height="100%"
          frameborder="0"
        ></iframe>
      </div>
      
      <div v-else-if="showLive" style="height:100%;position: relative">
        <Xgplayer 
          :url="selectOptimalLiveUrl(detail)" 
          :viewStyle="String(detail.viewStyle || '')"
          :matchId="String(detail.matchId || '')" 
        />
      </div>

      <!-- 主页面 -->
      <div
        class="container_top flex-col flex-x-center"
        :class="game_id == 201 ? 'bg201' : game_id == 202 ? 'bg202' : ''"
        v-else
      >
        <div class="flex-x-between flex-y-center">
          <div class="flex-col flex-center">
            <img
              class="logo"
              :src="
                detail.homeLogo ||
                'https://img.pandascore.live/default/player.png'
              "
            />
            <span class="font_din f14 name text_over">{{
              detail.homeName
            }}</span>
          </div>
          <div class="font_din f24">
            <div class="cenRow" v-if="game_id > 200">
              <div class="bgRow pmFont flex-center" v-if="detail.status === 1">
                {{ $t("未开始") }}
              </div>
              <div class="bgRow pmFont flex-center" v-if="detail.status === 5">
                {{ $t("延期") }}
              </div>
              <div class="bgRow pmFont flex-center" v-if="detail.status === 2">
                {{ handleCheck(detail) }}
                <span
                  class="shessFontTitle"
                  v-if="
                    (detail.gameId === 201 &&
                      (detail.state === 11 ||
                        detail.state === 13 ||
                        detail.state === 15 ||
                        detail.state === 17 ||
                        detail.state === 19)) ||
                    (detail.gameId === 202 &&
                      (detail.state === 11 ||
                        detail.state === 17 ||
                        detail.state === 13 ||
                        detail.state === 19))
                  "
                ></span>
              </div>
              <div class="bgRow pmFont flex-center" v-if="detail.status === 3">
                {{ $t("已结束") }}
              </div>
            </div>

            <div class="flex-y-center">
              <div>{{ detail.homeScore || 0 }}</div>
              <div style="margin: 0 0.04rem">-</div>
              <div>{{ detail.awayScore || 0 }}</div>
            </div>
          </div>
          <div class="flex-col flex-center">
            <img
              class="logo"
              :src="
                detail.awayLogo ||
                'https://img.pandascore.live/default/player.png'
              "
            />
            <span class="font_din f14 name text_over">{{
              detail.awayName
            }}</span>
          </div>
        </div>
        <!-- 足球篮球 体育-->
        <div v-if="game_id > 200" class="flex-center container_top_btn2">
          <div class="flex-y-center" @click="handleShowLive">
            <img src="https://img.pandascore.live/default/170867734253174622.jpg" alt="" />
            <span>{{ $t('视频直播') }}</span>
          </div>
          <div class="flex-y-center" @click="animatedLiveStreaming">
            <img src="https://img.pandascore.live/static/1pdkEjTJ8Ay63oZfhc7lM_24_24.png" />
            <span>{{ $t('动画直播') }}</span>
          </div>
        </div>
        <!-- 电竞类 -->
        <div v-if="game_id < 200" class="flex-center container_top_btn">
          <!-- <img
            :src="lang == 'zh_CN' ? 'https://img.pandascore.live/static/0fnvQjS4QDCIc91jHUIiL_264_72.png' : 'https://img.pandascore.live/static/liveimageicon.png'"
            @click="handleShowLive" style="margin-right:8px" /> -->
          <img
            :src="
              lang == 'zh_CN'
                ? 'https://img.pandascore.live/static/zu4Jcyz4Q6qDK-XymG5fa_264_72.png'
                : 'https://img.pandascore.live/static/animationliveimage.png'
            "
            @click="showAnmite = true"
          />
        </div>
      </div>
    </div>

    <!-- 状态面板 -->
    <template v-if="detail.status !== 1">
      <!-- csgo -->
      <div
        class="container_bot flex-x-between flex-y-center"
        v-if="game_id === 2"
      >
        <div class="team_logo">
          <img
            :src="
              detail.blueLogo ||
              'https://img.pandascore.live/default/player.png'
            "
          />
          <img
            class="line"
            :src="
              detail.blueSide === 1
                ? 'https://img.pandascore.live/static/z_zaBCdXibaGSucjJOUD7_60_30.png'
                : 'https://img.pandascore.live/static/JkS3tBpTO-MTfeMnjB_yW_60_30.png'
            "
            alt=""
          />
        </div>
        <div class="flex-col flex-y-center flex-1">
          <div class="team_round flex-center">
            <template v-if="detail.status === 2">
              <span v-if="detail.finished"
                >{{ $t("第") }}{{ detail.round }}{{ $t("局") }}
                {{ $t("已结束") }}</span
              >
              <span v-else-if="detail.round"
                >{{ $t("第") }}{{ detail.round }}{{ $t("局") }} {{ $t("第")
                }}{{ detail.roundNum }}{{ $t("回合") }}</span
              >
              <span v-else>{{ $t("进行中") }}</span>
            </template>
            <span v-else>{{ $t("已结束") }}</span>
          </div>
          <div class="flex-y-center w100">
            <div class="flex-1 flex-x-end">
              <img
                v-if="detail.blueFirstBloods"
                class="team_event_icon"
                src="https://img.pandascore.live/static/Dticw5-7IgNn4AEfBgocd_84_87.png"
              />
              <img
                v-if="detail.blueFiveKills"
                class="team_event_icon"
                src="https://img.pandascore.live/static/MKbeKHc49lOEgDpF9377q_84_87.png"
              />
              <img
                v-if="detail.blueTenKills"
                class="team_event_icon"
                src="https://img.pandascore.live/static/QXq4jFYSqFXoKHo00bnmi_84_87.png"
              />
              <img
                v-if="detail.blue16Win"
                class="team_event_icon"
                src="https://img.pandascore.live/static/Dnpg7s1mLI6b8MlNX_l-s_84_87.png"
              />
            </div>

            <div class="team_score">{{ detail.blueKill }}</div>
            <div class="team_mao">:</div>
            <div class="team_score">{{ detail.redKill }}</div>

            <div class="flex-1 flex-y-center">
              <img
                v-if="detail.redFirstBloods"
                class="team_event_icon"
                src="https://img.pandascore.live/static/Dticw5-7IgNn4AEfBgocd_84_87.png"
              />
              <img
                v-if="detail.redFiveKills"
                class="team_event_icon"
                src="https://img.pandascore.live/static/MKbeKHc49lOEgDpF9377q_84_87.png"
              />
              <img
                v-if="detail.redTenKills"
                class="team_event_icon"
                src="https://img.pandascore.live/static/QXq4jFYSqFXoKHo00bnmi_84_87.png"
              />
              <img
                v-if="detail.red16Win"
                class="team_event_icon"
                src="https://img.pandascore.live/static/Dnpg7s1mLI6b8MlNX_l-s_84_87.png"
              />
            </div>
          </div>
        </div>
        <div class="team_logo">
          <img
            :src="
              detail.redLogo || 'https://img.pandascore.live/default/player.png'
            "
          />
          <img
            class="line"
            :src="
              detail.redSide === 1
                ? 'https://img.pandascore.live/static/z_zaBCdXibaGSucjJOUD7_60_30.png'
                : 'https://img.pandascore.live/static/JkS3tBpTO-MTfeMnjB_yW_60_30.png'
            "
          />
        </div>
      </div>
      <!-- moba -->
      <div
        class="container_bot flex-x-between flex-y-center"
        v-if="game_id === 1 || game_id === 3 || game_id === 4"
      >
        <div class="team_logo">
          <img
            :src="
              detail.blueLogo ||
              'https://img.pandascore.live/default/player.png'
            "
          />
        </div>
        <div class="flex-col flex-y-center flex-1">
          <div class="flex-y-center f12 team_top">
            <div
              class="flex-y-center flex-x-end team_width"
              :style="
                detail.blueGoldsDiff > 0
                  ? 'visibility: visible'
                  : 'visibility: hidden'
              "
            >
              <img
                style="height: 0.18rem"
                src="https://img.pandascore.live/images/8df0ca6e-5d9c-4593-8b8b-24a0722deb51_62_62.png"
              />
              {{ detail.blueGoldsDiff }}
              <img
                style="height: 0.09rem"
                src="https://img.pandascore.live/images/ab040602-7c6e-4b00-add2-f3fd4c5cf6ae_22_26.png"
              />
            </div>
            <div class="team_round flex-center team_width">
              <template v-if="detail.status === 2">
                <span v-if="detail.finished"
                  >Q{{ detail.round }} {{ $t("已结束") }}</span
                >
                <span v-else-if="detail.bpPhase"
                  >Q{{ detail.round }}{{ $t("bp中") }}</span
                >
                <span v-else-if="detail.round"
                  >Q{{ detail.round }} {{ formatTime(detail.gameTime) }}</span
                >
                <span v-else>{{ $t("进行中") }}</span>
              </template>
              <div v-else>{{ $t("已结束") }}</div>
            </div>
            <div
              class="flex-y-center team_width"
              :style="
                detail.redGoldsDiff > 0
                  ? 'visibility: visible'
                  : 'visibility: hidden'
              "
            >
              <img
                style="height: 0.18rem"
                src="https://img.pandascore.live/images/8df0ca6e-5d9c-4593-8b8b-24a0722deb51_62_62.png"
              />
              {{ detail.redGoldsDiff }}
              <img
                style="height: 0.09rem"
                src="https://img.pandascore.live/images/ab040602-7c6e-4b00-add2-f3fd4c5cf6ae_22_26.png"
              />
            </div>
          </div>
          <div class="flex-y-center w100">
            <div class="flex-1 flex-x-end">
              <img
                v-if="detail.blueFiveKills"
                class="team_event_icon"
                src="https://img.pandascore.live/images/1afbd3d1-14dd-4cb3-ac79-6484042d3d1d_80_80.png"
              />
              <img
                v-if="detail.blueTenKills"
                class="team_event_icon"
                src="https://img.pandascore.live/images/3de685bc-a043-4a7f-b444-a846dc27b5ce_80_80.png"
              />
              <img
                v-if="detail.blueFirstTowers"
                class="team_event_icon"
                src="https://img.pandascore.live/images/64cb4965-1482-4d9b-b30b-dbdaf81ccb67_80_80.png"
              />
              <img
                v-if="detail.blueFirstBloods"
                class="team_event_icon"
                src="https://img.pandascore.live/images/929c511e-9202-4737-a9c0-09ac8714e5df_80_80.png"
              />
              <img
                v-if="detail.blueFirstNashors"
                class="team_event_icon"
                src="https://img.pandascore.live/images/390b5231-9fd2-42da-919c-8c296893a0f0_80_80.png"
              />
              <img
                v-if="detail.blueFirstDrakes"
                class="team_event_icon"
                src="https://img.pandascore.live/images/2b16642b-fbfb-4d7b-a330-25ec1a3003a3_80_80.png"
              />
            </div>
            <div class="flex-1 flex-x-center">
              <div class="team_score">{{ detail.blueKill }}</div>
              <div class="team_mao">:</div>
              <div class="team_score">{{ detail.redKill }}</div>
            </div>
            <div class="flex-1 flex-y-center">
              <img
                v-if="detail.redFiveKills"
                class="team_event_icon"
                src="https://img.pandascore.live/images/1afbd3d1-14dd-4cb3-ac79-6484042d3d1d_80_80.png"
              />
              <img
                v-if="detail.redTenKills"
                class="team_event_icon"
                src="https://img.pandascore.live/images/3de685bc-a043-4a7f-b444-a846dc27b5ce_80_80.png"
              />
              <img
                v-if="detail.redFirstTowers"
                class="team_event_icon"
                src="https://img.pandascore.live/images/64cb4965-1482-4d9b-b30b-dbdaf81ccb67_80_80.png"
              />
              <img
                v-if="detail.redFirstBloods"
                class="team_event_icon"
                src="https://img.pandascore.live/images/929c511e-9202-4737-a9c0-09ac8714e5df_80_80.png"
              />
              <img
                v-if="detail.redFirstNashors"
                class="team_event_icon"
                src="https://img.pandascore.live/images/390b5231-9fd2-42da-919c-8c296893a0f0_80_80.png"
              />
              <img
                v-if="detail.redFirstDrakes"
                class="team_event_icon"
                src="https://img.pandascore.live/images/2b16642b-fbfb-4d7b-a330-25ec1a3003a3_80_80.png"
              />
            </div>
          </div>
        </div>
        <div class="team_logo">
          <img
            :src="
              detail.redLogo || 'https://img.pandascore.live/default/player.png'
            "
          />
        </div>
      </div>
    </template>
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
        <iframe
          v-if="item.type == 1"
          @load="iframeLoaded"
          :src="item.url"
          :key="item.url"
          :height="stickyTop"
          width="100%"
          frameborder="0"
        ></iframe>
        <!-- 判断 当type=3时，引入笔记的组件 -->
        <NotesComponent
          v-else-if="item.type == 3"
          :matchId="match_id"
          :gameId="game_id"
        />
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
                      <div class="expert_desc">{{ item.userDescription }}</div>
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

                <!-- <div class="prediction_buy_list flex-x-between">
                  <div class="flex-center">
                    <div class="prediction_user_list" v-if="item.buyCount > 0">
                      <img class="icon_user" v-for="(item2, index2) in item.buyUserAvatar" :key="index2" :src="item2" />
                    </div>
                    <span v-if="item.buyCount > 0">{{ item.buyUserName }}{{ $t('等') }}{{ item.buyCount }}{{
                      $t('人刚刚购买了')
                    }}</span>
                  </div>
                  <div class="first_pay" v-if="item.firstPayPlans == true">
                    <span class="s1">{{ $t('首单特惠') }}</span>
                    <span class="s2">{{ $t('原价：') }}{{ item.gold }}</span>
                  </div>
                </div> -->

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
              :class="
                (item.isVip || item.isSVip) && item.type == 'WELCOME'
                  ? 'chatItem chatItem_content'
                  : !item.userId && item.type != 'VIRTUAL'
                  ? 'chatItem chatItem_userId'
                  : 'chatItem'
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
                <!-- <span v-if="(item.isVip || item.isSVip) && item.type == 'WELCOME'" class="honorable">尊贵的VIP用户</span> -->
                <!-- 管理员 来了 -->

                <!-- <span class="vip" v-if="item.is_vip">
                  <img class="level-img"
                    src="https://img.pandascore.live/images/2ab7ce4f-38ca-477d-a5d8-ca80c1d91814_32_32.png" alt="" />
                </span> -->
                <span
                  class="chatName"
                  v-if="item.userName"
                  :class="
                    item.hasFictitious && item.type == 'WELCOME'
                      ? 'chatName_hasFictitious'
                      : (item.isVip || item.isSVip) && item.type == 'WELCOME'
                      ? 'chatName_vip'
                      : item.level >= 6
                      ? 'chatName_level_2'
                      : 'chatName_level_1'
                  "
                >
                  {{ item.userName }}</span
                >
                <span
                  v-if="
                    (item.type != 'WELCOME' && item.userId) ||
                    item.type == 'VIRTUAL'
                  "
                  :class="
                    item.level >= 6 ? 'chatName_level_2' : 'chatName_level_1'
                  "
                  >：</span
                >
                <span
                  v-if="item.userId || item.type == 'VIRTUAL'"
                  class="chatContent"
                  :class="
                    item.hasFictitious && item.type == 'WELCOME'
                      ? 'chatName_hasFictitious'
                      : (item.isVip || item.isSVip) && item.type == 'WELCOME'
                      ? ' chatContent-color'
                      : item.type == 'WELCOME'
                      ? ' chatContent-coming'
                      : item.level >= 6
                      ? ' chatContent-color'
                      : ''
                  "
                  @click.stop
                  v-html="parseLinks(item.content)"
                ></span>
                <!-- 送礼物-->
                <span
                  v-else
                  class="chatContent_li"
                  v-html="parseLinks(item.content)"
                ></span>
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
                <!-- ADMIN 管理员 ANCHOR主播-->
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
                    (detail.chatroomUserRole === 'ADMIN' ||
                      detail.chatroomUserRole === 'ANCHOR') &&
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
                <!-- ADMIN管理员 HOUSING_MANAGEMENT房管 -->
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
                    detail.chatroomUserRole === 'HOUSING_MANAGEMENT'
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
                  class="report_btnget"
                  plain
                  type="primary"
                  >{{
                    chatroomInfo.housingManagement
                      ? $t("设置为房管")
                      : $t("解除房管")
                  }}</van-button
                >
                <!-- 举报 -->
                <van-button
                  class="report_btn"
                  @click="
                    chatroomOperate('VIRTUAL', reportList.id, reportList.userId)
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
    <div class="live_alert" v-if="show">
      <van-action-sheet
        v-model:show="show"
        @cancel="show = false"
        :round="false"
      >
        <div
          class="cn_alert"
          v-for="(item, index) in detail.anchorRoom"
          :key="index"
          @click="onSelect(index)"
        >
          <div class="name">{{ item.userName }}{{ $t("正在直播中…") }}</div>
          <div
            class="gold"
            v-if="item.hasPay == false && item.gold != 0"
            @click.stop="goToBuy(item)"
          >
            {{ item.gold }}{{ $t("金币解锁") }}
          </div>
        </div>
        <!-- <div class="cn_alert" @click="onSelect(0)">
            <div class="name" >小胖体育正在直播中…</div>
            <div class="gold" @click.stop="goToBuy('999')">5000金币解锁</div>
          </div>
		  <div class="cn_alert">
            <div class="name">小胖体育正在直播中…</div>
            <div class="gold" @click.stop="goToBuy('999')">5000金币解锁</div>
          </div>
		  <div class="cn_alert">
            <div class="name">小胖体育正在直播中…</div>
            <div class="gold" @click.stop="goToBuy('999')">5000金币解锁</div>
          </div>
		  <div class="cn_alert">
            <div class="name">小胖体育正在直播中…</div>
            <div class="gold" @click.stop="goToBuy('999')">5000金币解锁</div>
          </div>-->
      </van-action-sheet>
    </div>
    <!-- 圆角弹窗（底部） -->
    <van-popup
      v-model:show="showBottom"
      round
      position="bottom"
      closeable
      :style="{ maxHeight: '40%', padding: '.14rem .25rem .24rem .25rem' }"
    >
      <div class="video_source">{{ $t("切换视频源") }}</div>
      <div
        class="high_definition flex-center"
        :class="item.isPro ? 'high_definition_pro' : ''"
        v-for="(item, index) in detail.liveUrls"
        :key="index"
        @click="highDefinition(item)"
      >
        <img
          v-if="detail.liveUrlFlv == item.liveUrlFlv"
          class="hook"
          src="https://img.pandascore.live/static/hook5.png"
        />
        <img
          class="is_pro"
          v-if="item.isPro"
          src="https://img.pandascore.live/static/SVIP5.png"
        />
        <div class="definition">{{ item.language }}</div>
      </div>
    </van-popup>
    <van-popup
      v-model:show="showBottomCourse"
      round
      position="bottom"
      :style="{ maxHeight: '40%', padding: '.24rem .25rem' }"
    >
      <nuxt-link
        :to="`/detail/${item.matchId}?game_id=${item.gameId}&liveType=1`"
        class="course_list"
        v-for="(item, index) in courseList"
        :key="index"
      >
        <div class="startTime">
          {{ dayjs.unix(item.startTime).format("HH:mm") }}
        </div>
        <div class="conent">
          <div class="flex-x-end team">
            <img :src="item.homeLogo" class="team_icon" alt="" />
            <div class="team_name team_name_left text_over">
              {{ item.homeName }}
            </div>
          </div>
          <!-- 未开始 -->
          <div class="flex-y-center f12 course_active" v-if="item.status === 1">
            {{ $t("未开始") }}
          </div>
          <div class="flex-y-center f12 course_active" v-if="item.status === 2">
            {{ $t("进行中") }}
          </div>
          <!-- 已结束 -->
          <div class="flex-y-center f12 course_active" v-if="item.status === 3">
            {{ $t("已结束") }}
          </div>
          <div class="flex-y-start team">
            <div class="team_name team_name_right text_over">
              {{ item.awayName }}
            </div>
            <img :src="item.awayLogo" class="team_icon" alt="" />
          </div>
        </div>
      </nuxt-link>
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

    <!-- 主播送礼弹框 -->
    <van-popup
      v-model:show="isAnchor"
      round
      :style="{ minWidth: '90%', padding: '.24rem .18rem' }"
    >
      <div class="anchor">
        <div class="flex-x-between">
          <div class="userAvatar flex">
            <img alt="" :src="anchorLiveData.userAvatar" />
            <div class="userName">
              <div>{{ anchorLiveData.userName }}</div>
              <div class="userBrief">{{ anchorLiveData.userBrief }}</div>
            </div>
          </div>
          <div
            :class="
              anchorLiveData.isAttention
                ? 'follow flex-center follow_no'
                : 'follow flex-center'
            "
            @click="followUser"
          >
            <img
              src="https://img.pandascore.live/default/171506634956512828.jpg"
              alt=""
            />
            {{ anchorLiveData.isAttention ? $t("已关注") : $t("关注") }}
          </div>
        </div>
        <div class="title" v-html="parseLinks(anchorLiveData.brief)"></div>
        <div
          class="scrolling_text"
          v-html="anchorLiveData.detailIntroduce"
        ></div>
        <div class="flex-wrap flex anchor_img">
          <img
            v-for="(item, index) in anchorLiveData.introduceImages"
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
    >
      <div class="anchor_switched">
        <img
          src="https://img.pandascore.live/static/streaming_graphics.png"
          alt=""
          srcset=""
        />
        <div class="anchor_switched_conent">{{ $t("主播已切换直播内容") }}</div>
        <NuxtLink
          :to="`/customLive/${anchorContentObj.liveId}`"
          v-if="anchorContentObj.live === 2"
        >
          <div class="anchor_btn">{{ $t("去主播直播间") }}</div>
        </NuxtLink>
        <NuxtLink
          :to="`/detail/${anchorContentObj.chatroom_id}?game_id=${anchorContentObj.game_id}&liveType=2&liveId=${anchorContentObj.liveId}`"
          v-else
        >
          <div class="anchor_btn">{{ $t("去主播直播间") }}</div>
        </NuxtLink>
        <NuxtLink
          :to="`/detail/${match_id}?game_id=${game_id}&liveType=1`"
          target="_blank"
        >
          <div
            class="anchor_btn anchor_btn_bg"
            @click="isAnchorContent = false"
          >
            {{ $t("继续观看比赛") }}
          </div>
        </NuxtLink>
      </div>
    </van-popup>
    <!-- 该直播源为SVIP专享更快直播 -->
    <van-popup
      v-model:show="isPro"
      round
      :style="{ padding: '.16rem .23rem' }"
      closeable
    >
      <div class="svip_conent">
        <van-image
          width="156"
          height="125"
          src="https://img.pandascore.live/static/openmembership5.png"
        />
        <div class="svip_title">{{ $t("该直播源为SVIP专享更快直播") }}</div>
        <div class="svip_text">{{ $t("请前往App充值开通") }}</div>
        <van-button class="svip_btn" round type="success" @click="goDowload">{{
          $t("下载APP")
        }}</van-button>
      </div>
    </van-popup>
    <!-- 动画V3 -->
    <van-popup v-model:show="isAnimations" round position="bottom">
      <div class="live_streaming_source">
        <div class="live_title">{{ $t("请选择直播源") }}</div>
        <div
          :class="
            animationsVersion === item.version
              ? 'streaming streaming_active'
              : 'streaming'
          "
          v-for="(item, index) in detail.animations"
          :key="index"
          @click="changeAnima(item)"
        >
          {{ item.version }}
          <img
            v-if="animationsVersion === item.version"
            src="https://img.pandascore.live/static/animations_active.png"
            alt=""
            srcset=""
          />
        </div>
        <div class="sourc sour_no" v-if="detail.animations.length === 0">
          {{ $t("暂无直播源") }}
        </div>
        <div class="sourc" @click="isAnimations = false">{{ $t("取消") }}</div>
      </div>
    </van-popup>
    <div class="close_anchor" v-if="isAnchor" @click="isAnchor = false">
      <img src="https://img.pandascore.live/default/171507360157988524.jpg" />
    </div>
    <div ref="sticky"></div>
  </div>
</template>
<script lang="ts" setup>
import NotesComponent from "@/components/NotesComponent.vue"; // 新增导入
const { t } = useI18n();
import { useWebSocket } from "@vueuse/core";
import { useRect, useWindowSize } from "@vant/use";

const { safeGoBack } = useSafeRedirect();

const dayjs = useDayjs();
const sticky = ref() as any;
const stickyTop = ref(0);
const show = ref(false);
const isAnimations = ref(false);
const animationsVersion = ref("");
const animationsUrl = ref("");
const alertIndex = ref("");
const isAnchorContent = ref(false);
const anchorContentObj = ref({}) as any;
const heightLock = ref(true);
const route = useRoute();
const router = useRouter();
const loading = ref(true);
const detail = ref({}) as any;
const game_id = ref(route.query.game_id);
const match_id = ref(route.params.id);
const expert_active = ref(route.query.expert_active) as any;
const liveId = ref(route.query.liveId || 0);
const liveType = ref(Number(route.query.liveType) || 1); //1，视频直播，2，主播直播
const current = ref(0);
const anchorLiveUrl = ref("");
const viewStyle = ref("");
const token = useCookie("token");
const expertPlansList = ref([]) as any;
const menuList = ref([]) as any;
const userInfo = (useCookie("userInfo") as any) || {};
const ios = ref();
const android = ref();
const giftShow = ref(false);
const windowUrl = ref("");
const giftList = ref([]) as any;
const giftIndex = ref(0);
const userGoldInfo = ref(0);
const anchorLiveData = ref({}) as any;
const showBottom = ref(false);
const showBottomCourse = ref(false);
const courseList = ref([]) as any;
const isWatch = ref(false); // 直播菜单
const isPro = ref(false); // 该直播源为SVIP专享更快直播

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
const chatList = ref([]) as any; //聊天室消息
const scrollDom = ref(null) as any;
const reportList = ref({}) as any;
const reportShow = ref(false);
const chatroomInfo = ref({});
const network = ref(true);
const focus = ref(false);
const quickPop = ref(false);
const content = ref("");
const lang = useCookie("lang");
// const abroadType = ref(lang.value == "zh_CN" ? "DOMESTIC" : "FOREIGN");
const abroadType = ref("DOMESTIC");


const isAnchor = ref(false);
const isMessage = ref(false);
const liveLoading = ref("");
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
const sdkUrl = config.public.NUXT_SDKURL as any;

const ws = ref({}) as any;
ws.value = useWebSocket(
  `${config.public.NUXT_JAVA_WS}/live?os=app&token=${token.value || ""}&Lan=${
    lang.value
  }`,
  {
    immediate: false, //自动连接
    heartbeat: {
      message: JSON.stringify({
        op_type: 9,
      }),
      interval: 10000,
      pongTimeout: 10000,
    },
    onConnected: (ws) => {
      console.log("<======live连接成功======>");
    },
    onMessage: (ws, event) => {
      const res = JSON.parse(event.data);
      if (!res) return;
      handleMessage(res);
    },
  }
);

const wsChat = ref({}) as any;
wsChat.value = useWebSocket(
  `${config.public.NUXT_JAVA_Chat}/chat?chatroom_id=${match_id.value}&game_id=${
    game_id.value
  }&token=${token.value || ""}&lan=${lang.value}`,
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
              
              // 检查 scrollDom 是否存在
              if (!scrollDom.value || !scrollDom.value[0]) {
                console.warn('[WebSocket] scrollDom 不可用，跳过滚动处理');
                break;
              }
              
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
                  if (scrollDom.value && scrollDom.value[0]) {
                    scrollDom.value[0].scrollTop =
                      scrollDom.value[0].scrollHeight;
                  }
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
// 换成链接
const parseLinks = (text: any) => {
  if (!text) return;
  const regex = /((www\.|http[s]?:\/\/)[^\s]+)/g; // 匹配以www、http或https开头的链接的正则表达式
  return text.replace(regex, (match: any) => {
    let url = match.startsWith("www") ? `http://${match}` : match; // 如果链接以www开头，则在前面加上"http://"
    return `<a href="${url}" style="color: #3270E7" target="_blank">${match}</a>`; // 用链接标签替换匹配到的链接
  });
};

// 电竞
const menuListGame = ref([
  {
    title: t("聊天室"),
    type: "chat",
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
  // { title: t("专家数据"), url: "", type: 2 },
]);
// 篮球足球
const menuListSport = ref([
  // {
  //   title: t("聊天室"),
  //   type: 'chat',
  // },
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
    }/?matchId=${match_id.value}&sportId=${game_id.value}&lang=${lang.value}`,
    type: 1,
  },
  {
    title: t("指数"),
    url: `${sdkUrl}/exponent/exponentList?matchId=${match_id.value}&sportId=${game_id.value}&lang=${lang.value}`,
    type: 1,
  },

  // { title: t("专家数据"), url: "", type: 2 },
  {
    title: t("情报资讯"),
    url: `${sdkUrl}/m/intelligence?match_id=${match_id.value}&sport_id=${game_id.value}&lang=${lang.value}`,
    type: 1,
  },
  {
    title: t("笔记"),
    // url: `/notes/${match_id.value}?gameId=${game_id.value}`,
    url: ``,
    type: 3,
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
  if (game_id.value == 14) {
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

onMounted(() => {
  console.log(sdkUrl, "sdkUrl")
  console.log(lang.value, "langtest")
  // setTimeoutP();
  var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  var MAC = /macintosh|mac os x/i.test(navigator.userAgent) && !window.MSStream;
  windowUrl.value = window.location.href;
  // 父页面接收消息
  window.addEventListener("message", (event) => {
    if (event.data === "未登录") {
      router.push("/login");

    }
  });
  if (!iOS && !MAC) {
    // Android 设备
    android.value = true;
  } else {
    ios.value = true;
  }

  // 运动
  if (game_id.value > 200 && expert_active.value == 1) {
    current.value = 5;
  }
  // 电竞
  if (game_id.value < 200 && expert_active.value == 1) {
    current.value = 3;
  }
  // console.log(444444444, scrollDom.value[0].scrollTop)
  // setTimeout(() => {
  // nextTick(() => {
  // if (scrollDom.value?.length > 0) {

  // scrollDom.value[0].scrollTop = scrollDom.value[0].getBoundingClientRect().top;
  // scrollDom.value[0].scrollTop = scrollDom.value[0].scrollHeight
  // }
  // });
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
// ========== 视频播放器统一状态管理 ==========
// 播放器类型枚举
type PlayerType = 'live' | 'animation' | 'anchor' | null;

// 统一的视频播放器状态
const videoPlayer = reactive<{
  type: PlayerType;
  isActive: boolean;
}>({
  type: null,
  isActive: false,
});

// 为了保持向后兼容，保留原有的 ref（通过 computed 映射到新状态）
const showLive = computed({
  get: () => videoPlayer.type === 'live' && videoPlayer.isActive,
  set: (val: boolean) => {
    if (val) {
      videoPlayer.type = 'live';
      videoPlayer.isActive = true;
    } else if (videoPlayer.type === 'live') {
      videoPlayer.type = null;
      videoPlayer.isActive = false;
    }
  }
});

const showAnmite = computed({
  get: () => videoPlayer.type === 'animation' && videoPlayer.isActive,
  set: (val: boolean) => {
    if (val) {
      videoPlayer.type = 'animation';
      videoPlayer.isActive = true;
    } else if (videoPlayer.type === 'animation') {
      videoPlayer.type = null;
      videoPlayer.isActive = false;
    }
  }
});

const showAnchorLive = computed({
  get: () => videoPlayer.type === 'anchor' && videoPlayer.isActive,
  set: (val: boolean) => {
    if (val) {
      videoPlayer.type = 'anchor';
      videoPlayer.isActive = true;
    } else if (videoPlayer.type === 'anchor') {
      videoPlayer.type = null;
      videoPlayer.isActive = false;
    }
  }
});

// ========== 视频播放器工具函数 ==========

/**
 * 关闭所有播放器
 */
const closeAllPlayers = () => {
  videoPlayer.type = null;
  videoPlayer.isActive = false;
};

/**
 * 根据设备类型选择最优的直播URL
 * iOS优先使用 HLS(m3u8)，Android优先使用 FLV
 * @param source 包含 liveUrl 和 liveUrlFlv 的对象
 * @returns 选中的URL，如果都为空则返回空字符串
 */
const selectOptimalLiveUrl = (source: { liveUrl?: string; liveUrlFlv?: string }): string => {
  if (!source) {
    console.warn('[selectOptimalLiveUrl] source为空');
    return '';
  }
  
  const preferredUrl = ios.value ? source.liveUrl : source.liveUrlFlv;
  const fallbackUrl = ios.value ? source.liveUrlFlv : source.liveUrl;
  const selectedUrl = preferredUrl || fallbackUrl || '';
  
  console.log('[selectOptimalLiveUrl] 选择结果:', {
    isIOS: ios.value,
    liveUrl: source.liveUrl,
    liveUrlFlv: source.liveUrlFlv,
    preferredUrl,
    fallbackUrl,
    selectedUrl
  });
  
  return selectedUrl;
};

/**
 * 检查URL是否有效
 */
const isValidUrl = (url: string | undefined | null): boolean => {
  return !!url && url.trim().length > 0;
};

/**
 * 检查直播源是否有有效的URL
 */
const hasValidLiveUrl = (source: { liveUrl?: string; liveUrlFlv?: string }): boolean => {
  return isValidUrl(source?.liveUrl) || isValidUrl(source?.liveUrlFlv);
};

/**
 * 检查视频直播权限
 * liveMenu 的二进制第2位(index 1)表示视频直播权限
 * @param liveMenu 权限标识的十进制数字
 * @returns true表示有权限，false表示无权限
 */
const checkLivePermission = (liveMenu: number): boolean => {
  if (typeof liveMenu !== 'number') return false;
  
  // 将十进制转换为二进制字符串
  const binaryString = liveMenu.toString(2);
  // 创建长度为6的数组并填充0
  const binaryArray = new Array(6).fill(0);
  
  // 从右向左填充二进制位
  for (let i = 0; i < binaryString.length; i++) {
    binaryArray[6 - binaryString.length + i] = parseInt(binaryString[i]);
  }
  
  // 翻转数组后，index 1 表示视频直播权限位
  binaryArray.reverse();
  return binaryArray[1] === 1;
};

/**
 * 构建完整的动画直播URL
 * @param url 原始URL，可能是相对路径或完整URL
 * @returns 完整的URL
 */
const buildAnimationUrl = (url: string): string => {
  if (!url) return '';
  
  // 如果是相对路径，拼接CDN基础URL
  if (url.startsWith('/')) {
    // TODO: 将CDN地址移到配置文件中
    return `https://jiezucdn01-animation.marzdata.cn${url}`;
  }
  
  // 如果已经是完整URL，直接返回
  return url;
};

const init = async () => {
  const { result, status } = await useRequest.get(
    `/java/match/detail/${match_id.value}/${game_id.value}`,
    {
      userId: 0,
      anchorLiveId: liveId.value || "",
    }
  );
  loading.value = false;
  if (status === "success") {
    liveLoading.value = localStorage.getItem("config")
      ? JSON.parse(localStorage.getItem("config") || "{}").liveLoading
      : "";

    // 任务领取金币
    useRequest.get(`/java/user/isMatchLive/${match_id.value}/${game_id.value}`);
    useHead({
      title: result.seriesName || result.leagueName,
    });
    isViewStyle.value = Number(result.viewStyle);
    gold.value = Number(result.gold);
    // 0 是需要登录 1是直接观看
    if (isViewStyle.value === 0) {
      if (!token.value) {
        isViewStyle.value = 0;
      } else {
        isViewStyle.value = 1;
      }
    }
    detail.value = result;
    if (detail.value.animations.length > 0) {
      // 修改需求，取消了默认播放，需要选择才能播，所以注释掉
      // animationsVersion.value = detail.value.animations[detail.value.animations.length - 1].version;
      const rawUrl = detail.value.animations[detail.value.animations.length - 1].url;
      
      animationsUrl.value = buildAnimationUrl(rawUrl);
    }
    // 直播-视频直播
    if (liveType.value == 1) {
      console.log('视频直播检查 - liveType:', liveType.value, 'isLive:', detail.value.isLive, 'liveMenu:', detail.value.liveMenu);
      // 进入页面时不自动显示直播，需要用户点击触发
      // if (detail.value.isLive == true) {
      //   const binaryResult = decimalToBinaryArray(detail.value.liveMenu);
      //   console.log('二进制转换结果:', binaryResult, '原始liveMenu:', detail.value.liveMenu);
      //   if (binaryResult == 1) {
      //     // 添加URL有效性检查
      //     if (!detail.value.liveUrl && !detail.value.liveUrlFlv) {
      //       console.error('视频直播URL为空 - liveUrl和liveUrlFlv都为空');
      //       showLive.value = false;
      //     } else {
      //       showLive.value = true;
      //       console.log('显示视频直播组件 - liveUrl:', detail.value.liveUrl, 'liveUrlFlv:', detail.value.liveUrlFlv);
      //     }
      //   } else {
      //     console.log('视频直播权限检查失败 - binaryResult:', binaryResult);
      //   }
      // } else {
      //   console.log('视频直播不可用 - isLive为false');
      //   // showToast(t("暂无视频直播"));
      // }
    }
    // 直播-主播直播点进来的时候，执行下面的逻辑
    if (liveType.value == 2) {
      let arr = detail.value.anchorRoom;
      let arrObj = arr.find(
        (item: any) =>
          item.anchorId == liveId.value || item.liveId == liveId.value
      );
      anchorLiveData.value = arrObj;
      if (anchorLiveData.value) {
        // 使用统一的URL选择策略
        anchorLiveUrl.value = selectOptimalLiveUrl(arrObj);
        viewStyle.value = arrObj.viewStyle;
        showAnchorLive.value = true;
      } else {
        // 进入页面时不自动显示直播，需要用户点击触发
        // showLive.value = true;
      }
    }

    if (result.status === 2) {
      ws.value.open();
    }
    if (token.value) {
      userGold();
    }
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
      isFollow: !anchorLiveData.value.isAttention,
      userId: anchorLiveData.value.anchorId,
    });
    if (status === "success") {
      showToast(
        !anchorLiveData.value.isAttention
          ? t("关注成功！")
          : t("取消关注成功！")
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

const showBottomCourseClick = async () => {
  const { result, status } = await useRequest.get("/java/match/leagueToMatch", {
    gameId: game_id.value,
    seriesId: detail.value.seriesId,
  });
  if (status === "success") {
    courseList.value = result;
    showBottomCourse.value = courseList.value.length > 0 ? true : false;
  }
};

// 关注赛程
const handleAttention = async (e: any) => {
  if (!token.value) {
    showToast(t("请先登录, 再进行操作"));
    router.push("/login");;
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
      e.isAttention = !e.isAttention;
    }
  }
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

const handleMessage = (data: any) => {
  if (data.channel && data.channel === "LIVE") {
    if (!data.data.matchId) return false;
    if (
      data.data.gameId === detail.value.gameId &&
      detail.value.matchId === data.data.matchId
    ) {
      detail.value = {
        ...detail.value,
        ...data.data,
      };
    }
  }
};

const onSelect = (index: any) => {
  alertIndex.value = index;
  show.value = false;
  if (
    detail.value.anchorRoom[alertIndex.value].hasPay == false &&
    detail.value.anchorRoom[alertIndex.value].gold != 0
  ) {
    showToast(t("需要解锁之后可以观看直播"));
    return;
  }
  anchorLiveData.value = detail.value.anchorRoom[alertIndex.value];
  
  // 使用统一的URL选择策略
  anchorLiveUrl.value = selectOptimalLiveUrl(anchorLiveData.value);
  viewStyle.value = anchorLiveData.value.viewStyle;
  
  // 关闭其他播放器后显示主播直播
  closeAllPlayers();
  showAnchorLive.value = true;
};

const goToBuy = async (item: any) => {
  const { result, status } = await useRequest.post(
    "/java/orderpay/goldAnchor",
    {
      matchId: match_id.value,
      liveId: item.liveId,
      gameId: game_id.value,
    }
  );
  if (status == "success") {
    showToast(t("已解锁直播间"));
    setTimeout(() => {
      router.go(0);
    }, 2000);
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

const handleAnchor = () => {
  if (!userInfo.value) {
    router.push("/login");;
  } else {
    if (detail.value.anchorRoom.length == 0) {
      showToast(t("暂无主播直播"));
    } else {
      show.value = true;
    }
  }
};
let timerId = null; // 用于存储定时器ID
const animatedLiveStreaming = () => {
  if (!animationsUrl.value) {
    showToast(t("暂无动画直播"));
    return;
  }
  // setTimeout(() => {
  //   // liveLoading.value = ''; // 清空消息
  // }, 10000); // 4000毫秒后执行
  if (timerId) clearTimeout(timerId); // 如果已存在定时器，先清除
  timerId = setTimeout(() => {
    liveLoading.value = "";
    timerId = null; // 清空后重置定时器ID
  }, 5000);
  // showAnmite.value = true;
  isAnimations.value = true;
};
/**
 * 切换视频清晰度/视频源
 * @param item 包含视频源信息的对象
 */
const highDefinition = (item: any) => {
  // 1. 检查SVIP权限
  if (item.isPro && !userInfo.value?.isSVip) {
    if (!token.value) {
      navigateTo("/login");
      return;
    }
    isPro.value = true;
    return;
  }
  
  // 2. 检查URL有效性
  if (!hasValidLiveUrl(item)) {
    console.error('[highDefinition] 切换的视频源URL无效', item);
    showToast(t("该视频源不可用"));
    return;
  }
  
  // 3. 切换视频源
  closeAllPlayers(); // 先关闭当前播放器
  detail.value.liveUrl = item.liveUrl;
  detail.value.liveUrlFlv = item.liveUrlFlv;
  showLive.value = true; // 使用新URL启动播放器
  
  // 关闭视频源选择器
  showBottom.value = false;
};

/**
 * 处理显示视频直播
 * 检查权限、比赛状态、URL有效性后显示视频直播
 */
const handleShowLive = () => {
  // 1. 检查权限
  if (!checkLivePermission(detail.value.liveMenu)) {
    isWatch.value = true;
    return;
  }
  
  // 2. 检查比赛状态和直播状态
  // console.log('detail.value.status', detail.value.status)
  // if (detail.value.status !== 2) {
  //   showToast(t("比赛未开始"));
  //   return;
  // }
  
  if (!detail.value.isLive) {
    showToast(t("暂无视频直播"));
    return;
  }
  
  // 3. 检查是否有有效的直播URL
  if (!hasValidLiveUrl(detail.value)) {
    console.error('[handleShowLive] 视频直播URL无效', {
      liveUrl: detail.value.liveUrl,
      liveUrlFlv: detail.value.liveUrlFlv
    });
    showToast(t("暂无视频直播"));
    return;
  }
  
  // 4. 显示播放器
  // 如果有多个视频源，显示选择器
  if (detail.value.liveUrls && detail.value.liveUrls.length > 0) {
    showBottom.value = true;
  } else {
    // 直接播放
    closeAllPlayers(); // 先关闭其他播放器
    showLive.value = true;
  }
};
onBeforeRouteLeave(() => {
  clearInterval(intervalId.value);
});
const handleBackClick = () => {
  animationsVersion.value = "";
  // 取消定时器
  clearInterval(intervalId.value);
  if (liveId.value && Number(liveId.value) != 0) {
    if (history.state.back && history.state.back.indexOf('protocol') < 0) {
      safeGoBack();
    } else {
      router.replace("/match");
    }
    return;
  }
  // 判断是否有播放器在运行
  const hasActivePlayer = videoPlayer.isActive;
  
  if (!hasActivePlayer) {
    // 没有播放器运行，直接返回上一页
    if (history.state.back && history.state.back.indexOf('protocol') < 0) {
      safeGoBack();
    } else {
      router.replace("/match");
    }
  } else {
    // 有播放器运行，关闭播放器并调整布局
    closeAllPlayers();
    
    // 调整sticky位置
    const rootElement = document.documentElement;
    const computedStyle = window.getComputedStyle(rootElement);
    const fontSize = parseFloat(computedStyle.getPropertyValue("font-size"));
    
    // 布局常量（单位：rem）
    const DETAIL_HEADER_HEIGHT = 2.19; // 详情头部高度
    const TOP_TAB_HEIGHT_PX = 46;      // 顶部tab高度（px）
    const CHAT_TAB_HEIGHT_PX = 44;     // 聊天室tab高度（px）
    
    const conHeight = DETAIL_HEADER_HEIGHT * fontSize;
    let { height } = useWindowSize();
    stickyTop.value = height.value - (conHeight + TOP_TAB_HEIGHT_PX + CHAT_TAB_HEIGHT_PX);
  }
};
const handleCheck = (item: any) => {
  let MAP = {} as any;
  let str = "";
  // 篮球
  if (item.gameId === 201) {
    MAP = {
      0: t("进行中"),
      10: t("进行中"),
      11: t("第一节") + ` ${formatTime(item.gameTime)}`,
      12: t("第一节") + " " + t("已结束"),
      13: t("第二节") + ` ${formatTime(item.gameTime)}`,
      14: t("第二节") + " " + t("已结束"),
      15: t("第三节") + ` ${formatTime(item.gameTime)}`,
      16: t("第三节") + " " + t("已结束"),
      17: t("第四节") + ` ${formatTime(item.gameTime)}`,
      19: t("加时") + ` ${formatTime(item.gameTime)}`,
      20: t("已完赛"),
    };
    if (
      (item.state === 11 ||
        item.state === 13 ||
        item.state === 15 ||
        item.state === 17) &&
      item.gameTime == 0
    ) {
      str = t("进行中");
    } else {
      str = MAP[item.state];
    }
  }
  // 足球
  if (item.gameId === 202) {
    MAP = {
      0: t("进行中"),
      10: t("进行中"),
      11: `${item.gameTime}`,
      12: t("半场结束"),
      13: `${item.gameTime}`,
      15: `90+`,
      17: t("加时中"),
      19: t("点球中"),
      20: t("完场"),
    };
    if ((item.state === 11 || item.state === 13) && item.gameTime == 0) {
      str = t("进行中");
    } else if (item.state === 13 && item.gameTime > 90) {
      str = "90+";
    } else {
      str = MAP[item.state];
    }
  }
  return str;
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
//       menuList.value.splice(2, 0, obj)
//     }
//     liveLoading.value = result.liveLoading
//   }
// };
const intervalId = ref();

const setTimeoutP = async () => {
  intervalId.value = setTimeout(() => {
    showDialog({
      message: t("下载APP,可投屏电视看赛事直播"),
      theme: "round-button",
      showCancelButton: true,
      cancelButtonText: t("取消"),
      confirmButtonText: t("下载APP"),
    }).then(() => {
      if (config.public.NUXT_CHANNEL == "ty121") {
        window.location.href = "https://dbkal.mwbjaklh.com/api/c/z9qiift0";
        return;
      }
      navigateTo("/download");
    });
  }, 60000);
};
const goDowload = () => {
  if (config.public.NUXT_CHANNEL == "ty121") {
    window.location.href = "https://dbkal.mwbjaklh.com/api/c/z9qiift0";
    return;
  }
  router.push(`/download`);
};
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
  if (item.type == "WELCOME") {
    return;
  }
  // detail.value.chatroomUserRole === 'ADMIN' || detail.value.chatroomUserRole === 'ANCHOR' || detail.value.chatroomUserRole === 'HOUSING_MANAGEMENT'
  if (item.type !== "VIRTUAL") {
    const { result, status } = await useRequest.get("/java/chatroom/userInfo", {
      gameId: game_id.value,
      userId: item.userId,
      chatroomId: match_id.value,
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
    // matchId: match_id.value,
    gameId: game_id.value,
    chatroomId: match_id.value,
  });
  if (status === "success") {
    chatList.value = result;
    // nextTick(() => {
    //   scrollDom.value[0].scrollTop = scrollDom.value[0]?.scrollHeight;
    // });
    await nextTick();

    const el = scrollDom.value?.[0];
    if (!el) return;

    el.scrollTop = el.scrollHeight;
  }
};
const isViewStyle = ref("") as any;
const gold = ref("") as any;
// const getViewStyle = async () => {
//   const { result, status } = await useRequest.post("/java/getViewStyle", {
//     matchId: match_id.value,
//     gameId: game_id.value,
//     liveId: liveId.value ? liveId.value : null,
//   });
//   if (status === "success") {
//     isViewStyle.value = Number(result.viewStyle)
//     gold.value = Number(result.gold)
//     // 0 是需要登录 1是直接观看
//     if (isViewStyle.value === 0) {
//       if (!token.value) {
//         isViewStyle.value = 0
//       } else {
//         isViewStyle.value = 1
//       }
//     }
//   }
// }
const handleGold = () => {
  const type = detail.value.payType === "DIAMOND" ? "钻石" : "金币";

  showConfirmDialog({
    title: t("确认"),
    confirmButtonText: t("确认"),
    cancelButtonText: t("取消"),
    message:
      t("需要解锁之后可以观看直播,点击确认按钮之后将花费") +
      detail.value.gold +
      type +
      t("解锁该直播间"),
  })
    .then(() => {
      // 1，视频直播
      if (liveType.value == 1) {
        liveUnlock();
      }
      // 2，主播直播
      if (liveType.value == 2) {
        goldAnchor();
      }
    })
    .catch(() => {});
};
// 解锁主播直播
const goldAnchor = async () => {
  if (!userInfo.value) {
    router.push("/login");;
  } else {
    const { status } = await useRequest.post("/java/orderpay/goldAnchor", {
      matchId: match_id.value,
      liveId: liveId.value,
      gameId: game_id.value,
    });
    if (status == "success") {
      anchorLiveData.value.hasPay = true;
      isViewStyle.value = 1;
    }
  }
};
// 解锁原生直播
const liveUnlock = async () => {
  
  if (!userInfo.value) {
    router.push("/login");;
  } else {
    const { status } = await useRequest.post(
      "/java/orderpay/match/pay/liveUnlock",
      {
        matchId: match_id.value,
        liveId: liveId.value,
        gameId: game_id.value,
        unlockType: "match",
      }
    );
    if (status === "success") {
      isViewStyle.value = 1;
    }
  }
};
const loginPage = () => {
  router.push("/login");;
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
    chatroomId: Number(match_id.value),
    gameId: game_id.value,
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
// 游戏ID查询快捷发言
const chatroomSpeech = async () => {
  const { result, status } = await useRequest.get(
    `/java/live/getChatroomSpeech`,
    {
      types: "GAMEORSPORT",
      gameId: game_id.value,
      abroadType: abroadType.value,
    }
  );
  if (status === "success") {
    quickList.value = result;
  }
};
// 等级动画v3
const changeAnima = (item: any) => {
  animationsVersion.value = item.version;
  animationsUrl.value = buildAnimationUrl(item.url);
  isAnimations.value = false;
  showAnmite.value = true;
};

onUnmounted(() => {
  if (timerId) clearTimeout(timerId); // 组件卸载时清除定时器
  clearTimeout(intervalId.value);
  intervalId.value = [];
  wsChat.value.close();
  ws.value.close();
});

// getSEOConfig();
init();
getExpertPlans();
getGiftList();
chatroomSpeech();
// getViewStyle();
handleChat();
getRoom();
onBeforeUnmount(() => {
  ws.value.close();
  wsChat.value.close();
});
// onUpdated(() => {
//   nextTick(() => {
//     if (scrollDom?.value) {
//       console.log(111, scrollDom.value[0].scrollTop)
//       scrollDom.value[0].scrollTop = scrollDom.value[0].getBoundingClientRect().top;
//     }
//   });
// });
</script>
<style lang="less" scoped>
.svip_conent {
  text-align: center;

  .svip_btn {
    background: #550cec;
    border: none;
    margin-top: 0.18rem;
    min-width: 0.96rem;
    height: 0.34rem;
  }

  .svip_text {
    font-weight: 400;
    font-size: 0.12rem;
    color: #666666;
    line-height: 0.17rem;
    text-align: center;
    margin-top: 0.08rem;
  }

  .svip_title {
    font-weight: 600;
    font-size: 0.16rem;
    color: #42341f;
    color: #000000;
    line-height: 0.2rem;
    text-align: center;
    font-style: normal;
    margin-top: 0.16rem;
  }
}

.live_loading {
  width: 100%;
  height: 100%;
  text-align: center;
  line-height: 100%;
  background-color: #000;

  img {
    width: 2rem;
  }
}

.live_streaming_source {
  .sour_no {
    margin: 0.5rem 0;
  }

  .sourc {
    font-weight: 400;
    font-size: 0.14rem;
    color: #666666;
    line-height: 0.2rem;
    font-style: normal;
  }

  .streaming_active {
    color: #550cec !important;
  }

  .streaming {
    width: 100%;
    height: 0.44rem;
    background: #efefef;
    border-radius: 0.08rem;
    line-height: 0.44rem;
    font-weight: 400;
    font-size: 0.14rem;
    color: #000000;
    font-style: normal;
    text-align: center;
    margin-bottom: 0.16rem;
    position: relative;

    img {
      position: absolute;
      width: 0.12rem;
      height: 0.12rem;
      right: 0.14rem;
      top: 0.16rem;
    }
  }

  .live_title {
    font-weight: 600;
    font-size: 0.14rem;
    color: #000000;
    margin-bottom: 0.2rem;
    line-height: 0.2rem;
  }

  padding: 0.16rem 0.18rem;
  text-align: center;
}

.animations_box {
  width: 100%;
  height: 100%;
  position: relative;

  .animations {
    position: absolute;
    top: 0.3rem;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 0.78rem;
    height: 0.22rem;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 0.13rem;
    border: 0px solid rgba(255, 255, 255, 0.65);
    font-weight: 500;
    font-size: 0.1rem;
    color: #ffffff;
    line-height: 0.17rem;
    font-style: normal;

    img {
      width: 0.1rem;
      height: 0.1rem;
      margin-left: 0.02rem;
    }
  }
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

  // transform: translate(-50%, -50%);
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
  height: 2.56rem;
  width: 100%;
  background: #141415;
  text-align: center;
  padding-top: 0.5rem;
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
    font-size: 0.12rem;
    font-weight: 400;
    color: #000;
    padding: 0 0.08rem;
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
      align-items: center;
      width: 40%;
    }

    .course_active {
      // width: .52rem;
      // height: .22rem;
      background: #14191e;
      border-radius: 0.04rem;
      font-size: 0.12rem;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      color: #ffffff;
      // line-height: .22rem;
      padding: 0 0.02rem;
      margin: 0 0.05rem;
      text-align: center;
      justify-content: center;
    }
  }

  .team_name_left {
    margin-left: 0.06rem;
  }

  .team_name_right {
    margin-right: 0.06rem;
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

  .title_img {
    width: 0.12rem;
    height: 0.12rem;
  }

  &.transparent {
    .van-nav-bar {
      background: transparent;
    }
  }

  // &.bg {
  //   .van-nav-bar {
  //     background: url("https://img.pandascore.live/static/S2VcY7zK8cjI9mVjxaqsq_750_580.png") no-repeat;
  //     background-size: 100%;
  //   }
  // }

  .van-nav-bar__left {
    padding: 0;
  }
}

.video_source {
  font-weight: 600;
  font-size: 0.14rem;
  color: #000000;
  line-height: 0.2rem;
  text-align: center;
  margin-bottom: 0.18rem;
}

.high_definition_active {
  background: #000 !important;
  color: #fff !important;
}

.high_definition_pro {
  background: linear-gradient(90deg, #f6e9c7 0%, #ddb77f 100%) !important;
  color: #925514 !important;
}

.high_definition {
  width: 3.24rem;
  height: 0.44rem;
  background: #f6f6f6;
  border-radius: 0.04rem;
  line-height: 0.44rem;
  text-align: center;
  font-size: 0.14rem;
  font-family: PingFangSC, PingFang SC;
  font-weight: 600;
  color: #000000;
  margin-bottom: 0.12rem;
  position: relative;

  .is_pro {
    margin-right: 0.04rem;
    width: 0.4rem;
    height: 0.13rem;
  }

  .hook {
    position: absolute;
    top: 0;
    right: 0;
    width: 0.43rem;
    height: 0.15rem;
  }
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
.bgRow {
  font-size: 24px;
}
.container {
  position: relative;

  .attention_icon {
    position: fixed;
    right: 0.14rem;
    top: 0.14rem;
    z-index: 999;
    width: 0.18rem;
  }

  .container_top {
    background: linear-gradient(
      180deg,
      #b3bcc9 0%,
      rgba(255, 255, 255, 0) 100%
    );
    height: 100%;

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
      margin-left: 0.06rem;
    }

    .gift_moent {
      // position: absolute;
      // right: .15rem;
      // bottom: .12rem;
      font-weight: 400;
      font-size: 0.12rem;
      color: #00aafb;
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
      // height: 0.24rem;
      padding: 0.03rem 0.07rem;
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
        width: 40%;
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
        top: -0.04rem;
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
      // margin-bottom: 0.19rem;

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
    border: 0.01rem solid #373c43;
    width: 2.78rem;
  }

  .send_btn {
    font-size: 0.16rem;
    width: 0.6rem;
    height: 0.46rem;
    background: #373c43;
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
