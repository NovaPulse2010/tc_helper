<template>
  <div class="user">
    <div class="gradient-overlay"></div>
    <div class="head">
      <div class="head_setting" @click="seetingClick">
        <img
          src="https://file.okayscore.com/icon/UI_mine_home_icon12.png"
          alt=""
        />
      </div>
      <!-- 用户登录 -->
      <div
        class="flex-y-center user_login"
        v-if="userInfo && userInfo.name"
        @click="goHOme"
      >
        <img :src="userInfo.avatar" class="head_avatar" alt="" />
        <div class="f18 fw">
          <div class="unikname">
            <div class="grade" v-if="userInfo.grade">
              <!-- lv.{{ handLevelList(userInfo.grade)?.level }} -->
              <!-- {{ userInfo.uid }} -->
            </div>
            <div class="name">{{ userInfo.name }}</div>
          </div>
          <div v-if="userInfo.isSVip" class="membership_vip flex-y-center">
            <img src="https://img.pandascore.live/static/SVIP5.png" />{{
              $t("SVIP有效期至")
            }}{{
              lang == "zh_CN"
                ? dayjs(userInfo.expirationDateSVip * 1000).format("YYYY/MM/DD")
                : dayjs(userInfo.expirationDateSVip * 1000).format("DD/MM/YYYY")
            }}
          </div>
          <div v-else-if="userInfo.isVip" class="membership_vip flex-y-center">
            <img src="https://img.pandascore.live/static/vip5.png" />{{
              $t("VIP有效期至")
            }}{{
              lang == "zh_CN"
                ? dayjs(userInfo.expirationDate * 1000).format("YYYY/MM/DD")
                : dayjs(userInfo.expirationDate * 1000).format("DD/MM/YYYY")
            }}
          </div>
          <!-- <div v-else class="unikname_membership">{{ $t("未开通会员") }}</div> -->
        </div>
        <!-- 编辑个人资料 -->
         <div class="setInfo">
          <span>编辑个人资料</span>
          <img src="https://file.okayscore.com/h5_help/icon_back.svg" alt="">
         </div>
      </div>
      <!-- 未登录 -->
      <div class="flex-y-center user_login" v-else @click="handleJump">
        <img src="https://file.okayscore.com/h5_help/player.png" class="head_avatar" alt="">
        <div class="f18 fw login_text">{{ $t("未登录") }}</div>
      </div>
    </div>
    <div class="card flex-col">
      <!-- <div class="card_wrap flex-x-between flex-y-center">
        <div
          class="flex-x-between"
          @click="handleJump('/user/rechargeDetail')"
          style="width: 50%"
        >
          <div style="flex: 1">
            <div class="f14 mb28">我的钱包</div>
            <div class="font_din f20">
              {{ userGold && userGold.gold ? userGold.gold : 0 }}
            </div>
          </div>
          <img
            class="card_img1"
            src="https://file.okayscore.com/icon/UI_mine_home_icon02.png"
            alt=""
          />
        </div>
        <div class="xian"></div>

        <div
          class="flex-x-between"
          @click="handleJump('/user/history')"
          style="width: 50%"
        >
          <div style="flex: 1">
            <div class="f14 mb28">历史方案</div>
            <div class="font_din f20">{{ total }}</div>
          </div>
          <img
            class="card_img2"
            src="https://file.okayscore.com/icon/UI_mine_home_icon01.png"
            alt=""
          />
        </div>
      </div> -->
       <div class="stats-section">
        <UserRecordStats
          :stats="recodeListState"
          @view-all="handleGoBuyRecord('/buyRecord')"
          @view-status="handleStatusPageJump"
        />
        </div>
      
    </div>
    <div class="top_menu">
      <div
        class="top_menu_item"
        v-for="(item, index) in topMenuList"
        :key="index"
        @click="handleJump(item.url)"
      >
        <div class="top_menu_item_desc">
          <img class="icon" :src="item.icon" alt="" />
          <div class="name">{{ item.name }}</div>
        </div>
       <div class="top_menu_item_notice">
          <div class="name">{{item.notice}}</div>
          <img   
            src="https://file.okayscore.com/icon/UI_zhuanjia_more_arrow.png"
          />
       </div>
      </div>
    </div>

    <!-- 下面：作者入驻，投诉与建议，客服电话，在线客服，常见问题 帮助中心-->
    <div class="bottom_menu">
      <div
        class="menu_item flex-x-between flex-y-center"
        v-for="(item, index) in bottomMenuList"
        :key="index"
        @click="handleJump(item.url)"
      >
        <div class="flex-y-center row_name">
          <img class="icon" :src="item.icon" alt="" />
          <div class="name">
            {{
              item.name
            }}
          </div>
          <span v-if="item.badge > 0" class="menu-badge">{{ item.badge }}</span>
        </div>
        <img
          class="left"
          src="https://file.okayscore.com/h5_help/icon_back.svg"
        />
      </div>
    </div>
    <!-- <Dowload /> -->
    <van-popup
      :show="isLanguage"
      closeable
      round
      position="bottom"
      custom-style="height: 20%"
      @close="isLanguage = false"
      close-icon="https://img.pandascore.live/static/language_clone.png"
    >
      <div class="language_conent">
        <div class="language_title">{{ $t("切换语言") }}</div>
        <div
          :class="lang == item.type ? 'language_list_active' : ''"
          class="language_list flex-x-between flex-y-center"
          v-for="(item, index) in actions"
          :key="index"
          @click="onSelect(item.text)"
        >
          <div class="text flex-y-center">
            <img :src="item.img" alt="" srcset="" />
            {{ item.text }}
          </div>
          <img
            class="active"
            v-if="lang == item.type"
            src="https://img.pandascore.live/static/勾选@2x.png"
            alt=""
            srcset=""
          />
        </div>
      </div>
    </van-popup>
    <!-- 圆角弹窗（居中） -->
    <van-popup
      v-model:show="isSVip"
      round
      :style="{ padding: '.25rem .59rem' }"
      closeable
    >
      <div class="svip_conent">
        <van-image
          width="156"
          height="125"
          src="https://img.pandascore.live/static/openmembership5.png"
        />
        <div class="svip_title">{{ $t("请前往APP开通会员") }}</div>
        <van-button class="svip_btn" round type="success" @click="goDowload">{{
          $t("打开APP")
        }}</van-button>
      </div>
    </van-popup>
  </div>
  <Footer />
</template>
<script lang="ts" setup>
import { useRedeemStats } from '@/composables/useRedeemStats';
import { useMailUnread } from '@/composables/useMailUnread';

import {
  getActions,
  getMenuList,
  getLevelList,
  getTopMenuList,
  getBottomMenuList,
} from "@/composables/configData";
const config = useRuntimeConfig();
const CHANNEL = config.public.NUXT_CHANNEL as any;
const { t } = useI18n();
const router = useRouter();
const userInfo = (useCookie("userInfo") as any) || {};
const newsCount = ref({});
const userGold = ref({});
const todayGold = ref(0);
const messageNum = ref(0);
const isAlert = ref(false);
const isLanguage = ref(false);
const isSVip = ref(false);
const lang = useCookie("lang");
const dayjs = useDayjs();
const actionLanguage = ref("English");

const actions = ref(getActions());
const topMenuList = ref(getTopMenuList());
const bottomMenuList = ref(getBottomMenuList());
const total = ref(0);
const isExpert = ref(2);

const { redeemCount, fetchRedeemCount } = useRedeemStats();
const { unreadCount, fetchUnreadCount } = useMailUnread();

const recodeListState = reactive({  
  awaitOpen: 0, // 待出票
  awaitTick: 0, // 待开奖
  lost: 0,      // 未中奖
  won: 0,       // 已中奖
  isShow: null
});

// 路由跳转锁：确保每次进入记录页清空缓存Tab
const handleGoBuyRecord = (url: string) => {
  if (!userInfo.value || !userInfo.value.uid) {
    router.push("/login");
    return;
  }  
  localStorage.setItem('BuyrecordTab', '');
  router.push(url);
};

const handleStatusPageJump = (statusId: number | string) => {
  const pageMap: Record<string, string> = {
    '2': '/buyRecord/?status=2',
    '3': '/buyRecord?status=3',
    '4': '/buyRecord?status=4',
    '1': '/buyRecord?status=1'
  };
  const path = pageMap[String(statusId)];
  if (path) handleGoBuyRecord(path);
};

const handleGoPage = (url: string) => {
  if (!userInfo.value) {
    router.push("/login");
    return;
  }  
  localStorage.setItem('BuyrecordTab', '');
  router.push(url);
};
// 获取资讯数量
const handleCount = async () => {
  const { result, status } = await useRequest.get("/java/user/newsCount", {
    userId: userInfo.value.uid,
  });
  if (status === "success") {
    newsCount.value = result;
  }
};
const goDowload = () => {
  if (
    config.public.NUXT_CHANNEL == "ty121" ||
    config.public.NUXT_CHANNEL == "ty122"
  ) {
    window.location.href = "https://dbkal.mwbjaklh.com/api/c/z9qiift0";
    return;
  }
  router.push(`/download`);
};
// 获取金币
const handleUserGold = async () => {
  const { result, status } = await useRequest.get("/java/user/userGold", {
    userId: userInfo.value.uid,
  });
  if (status === "success") {
    userGold.value = result;
  }
};
// 获取待领金币
const handleTodayGold = async () => {
  const { result, status } = await useRequest.get(
    "/java/user/getTodayGold",
    {}
  );
  if (status === "success") {
    todayGold.value = result;
  }
};
const handleMessage = async () => {
  const { result, status } = await useRequest.get(
    `/java/usermsg/newMessageCount`,
    {}
  );
  if (status === "success") {
    messageNum.value = result;
    // console.log(result)
  }
};
const userLevel = async () => {
  isAlert.value = !isAlert.value;
};
const seetingClick = () => {  
  if (!userInfo.value) {
    router.push("/login");;
  } else {
    router.push("/user/setting");
  }
};

// 接口查询是否是专家 /user/expertApplyStart
const checkExpertApplyStart = async () => {
  try {
    const { result, status } = await useRequest.post(
      `/java/user/expertApplyStart`
    );

    isExpert.value = result;
    return result;
  } catch (error) {
    showToast("查询失败，请重试");
    console.error("查询失败:", error);
  }
};
const handleJump = async (url: string) => {
  
  // 保证每次进入方案列表页都是默认全部tab
  localStorage.setItem('ItemTab', '');

  const urls = ["/user/faq", "/user/purchasedOrders", "/user/chart"];
  if (url == "/user/lang") {
    isLanguage.value = true;
    return;
  }
  if (url == "/expert/member") {
    isSVip.value = true;
    return;
  }
  if (url == "/user/recharge") {
    showToast(t("请前往网页端或app端充值"));
    return;
  }
  if (urls.includes(url)) {
    showToast(t("敬请期待"));
    return;
  }
  if (!userInfo.value) {
    router.push("/login");;
  } else {
    if (url == "/expert/MyMessege") {
      useRequest.get(`/java/usermsg/messageAllStatus`);
      router.push(url);
    } else {
      router.push(url);
    }
  }
};
const goHOme = () => {
  const userId = userInfo.value.uid;
  // router.push({ path: "/user/homepage", query: { userId: userId } });
  router.push(`/user/edit?userId=${userId}`);
};
//  语言
const { locale, setLocale } = useI18n();
// 语言映射关系
const languageMap: Record<string, string> = {
  English: "en_US",
  Português: "pt",
  日本語: "jp",
  "（中文）繁體": "zh_tw",
  "Tiếng Việt": "vi",
  中文: "zh_CN",
};
const onSelect = (action: string) => {
  // 通过映射表获取语言代码，默认使用中文
  const langCode = languageMap[action] || "zh_CN";

  // 设置语言
  lang.value = langCode;
  setLocale(langCode);

  // 更新界面状态
  isLanguage.value = false;
  actionLanguage.value = action;
};
// const abroadType = ref(lang.value == 'zh_CN' ? 'FOREIGN' : 'DOMESTIC')
// const getConfig = async () => {
//   const { result, status } = await useRequest.get(`/java/system/config`, { type: abroadType.value });
//   if (status === "success") {
//     localStorage.setItem('config', JSON.stringify(result))
//   }
// };

// 获取列表
const getList = async () => {
  if (!userInfo.value) {
    total.value = 0;
    return;
  }
  try {
    const { result } = await useRequest.get("/java/plan/match/list", {
      page: 1,
      pageSize: 999,
    });

    // 保存总记录数
    total.value = result.total || 0;
  } catch (error) {
    console.error("获取列表失败：", error);
  } finally {
  }
};
if (userInfo.value && userInfo.value.uid) {
  handleCount();
  // handleUserGold();
  // handleTodayGold();
  handleMessage();
  getList();
  checkExpertApplyStart();
}
const index = actions.value.findIndex((action) => action.type === lang.value);
if (index !== -1) {
  actionLanguage.value = actions.value[index].text;
} else {
  actionLanguage.value = "";
}

/*
获取购买记录数
*/
const getRecords = async () => {
  if (!userInfo.value) {    
    return;
  }
  try {
    const { result } = await useRequest.get("/java/tc_plan_operation/getOrderCount");
    let getLists = result || []
    getLists.forEach((item:any) => {
      const status = String(item.status);
        if (status === '2') {
          recodeListState.awaitOpen = item.count;
        } else if (status === '0') {
          recodeListState.awaitTick = item.count;
        } else if (status === '1') {
          recodeListState.won = item.count;
          recodeListState.isShow = item.isShow
        } else if (status === '3') {
          recodeListState.lost = item.count;
        }
      // if (element.status == '0') {  // 待开奖
      //   recodeListState.awaitTick = (element as any).count;
      // } else if (element.status == '2') { // 待出票
      //   recodeListState.awaitOpen = (element as any).count;
      // } else if (element.status == '9') {  //已开奖
      //   recodeListState.already = (element as any).count;
      // }      
    });
    // 获取并设置兑奖统计 (使用共享状态逻辑)
    fetchRedeemCount();
      console.log(recodeListState, "recodeListState");
  } catch (error) {
    console.error("获取购买记录失败！", error);
  } finally {
  }
};

// 监听 redeemCount 变化，更新菜单 Badge
watch(redeemCount, (newVal) => {
  const redeemItem = bottomMenuList.value.find(
    (item: any) => item.name === '用户兑奖'
  );
  if (redeemItem) {
    redeemItem.badge = newVal;
  }
}, { immediate: true });

// 监听邮件未读数变化，更新菜单 Badge
watch(unreadCount, (newVal) => {
  const mailItem = bottomMenuList.value.find(
    (item: any) => item.name === '我的邮件'
  );
  if (mailItem) {
    mailItem.badge = newVal;
  }
}, { immediate: true });
onMounted(() => {
  //获取购买记录数
  getRecords();
  // 获取邮件未读数
 fetchUnreadCount(true);
//  获取用户未兑奖数
fetchRedeemCount(true)
});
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

  .svip_title {
    font-weight: 400;
    font-size: 0.14rem;
    color: #000000;
    line-height: 0.2rem;
    text-align: center;
    font-style: normal;
    margin-top: 0.16rem;
  }
}

.language_conent {
  .language_title {
    font-weight: 600;
    font-size: 0.14rem;
    color: #000000;
    line-height: 0.2rem;
    text-align: center;
    margin: 0.2rem 0 0.14rem 0;
  }

  padding: 0 0.15rem;

  .language_list_active {
    background: #f5f5f5;
    border-radius: 8px;
  }

  .language_list {
    padding: 0.11rem 0.16rem;
    margin-bottom: 0.06rem;

    .active {
      width: 0.14rem;
      height: 0.14rem;
    }

    .text {
      font-weight: 400;
      font-size: 14px;
      color: #666666;
      line-height: 20px;
      text-align: left;
      font-style: normal;

      img {
        width: 0.22rem;
        height: 0.22rem;
        margin-right: 0.1rem;
      }
    }
  }
}

.language {
  width: 0.18rem;
  height: 0.18rem;
  // margin-top: .06rem;
}

.user {
  min-height: 100vh;
  font-size: 0.16rem;
  // padding-bottom: .4rem;
  padding-bottom: 0.6rem;
  position: relative;
  z-index: 1;
  background: linear-gradient(to bottom,#f5b4b53d 752px, #FAFAFA);
}

.gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  
  z-index: -1;
  pointer-events: none;
}
.head {
  // width: 3.75rem;
  // height: 1.83rem;
  // // background: url("https://img.pandascore.live/static/pIAE4OWY_6uYpCc4DwfQq_1125_699.png") no-repeat;
  // // background-size: 100% 100%;
  width: 100%;
  padding: 0 0.14rem;
  position: relative;


  .diamonds {
    .diamonds_wrap {
      width: 100%;
      height: 1.2rem;
      // background: linear-gradient(to right, #2e1f12 0%, #644418 100%);
      background: url("https://file.okayscore.com/icon/vip_icon_01.png")
        no-repeat center center;
      background-size: 100% 100%;
      border-radius: 0.14rem 0.14rem 0 0;
      padding: 0.12rem 0.14rem;
      img {
        width: 0.74rem;
        // height: .64rem;
        margin-bottom: 0.08rem;
      }
      .text {
        font-weight: 400;
        font-size: 0.12rem;
        color: #fff;
        padding-top: 0.2rem;
      }
    }
    // .diamonds_box {
    //   .recharge {
    //     width: .70rem;
    //     height: .26rem;
    //     background: linear-gradient(270deg, #F2ECD8 0%, #D0C6BB 100%);
    //     border-radius: .1rem;
    //     font-weight: 600;
    //     font-size: .1rem;
    //     color: #000000;
    //     line-height: .26rem;
    //     text-align: center;
    //     border: none;

    //     img {
    //       width: .08rem;
    //       height: .08rem;
    //       margin-left: .04rem;
    //     }
    //   }

    //   width: 100%;
    //   height: 100%;
    //   padding: .09rem .12rem .1rem .16rem;
    //   position: absolute;
    //   align-items: center;

    //   .text {
    //     img {
    //       width: .14rem;
    //       height: .14rem;
    //       margin-right: .04rem;
    //     }

    //     .span {
    //       font-weight: 400;
    //       font-size: .12rem;
    //       color: #C1C1C1;
    //       margin-top: .05rem;
    //     }

    //     font-weight: 600;
    //     font-size: .18rem;
    //     color: #FFFFFF;
    //     line-height: .2rem;
    //   }
    // }

    // position: relative;
    width: 100%;
    // height: .60rem;
    margin-top: 0.17rem;

    .bg {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
    }
  }

  .membership_vip {
    margin-top: 0.04rem;
    font-weight: 400;
    font-size: 0.12rem;
    color: #be7323;
    line-height: 0.17rem;

    img {
      width: 0.4rem;
      height: 0.13rem;
      margin-right: 0.04rem;
    }
  }

  .login_text {
    font-size: 32px;
    margin-left: 16px;
    font-family: "AlibabaPuHuiTi-2-55-Regular";
    color: #363636 ;
  }
  .unikname_membership {
    font-weight: 400;
    font-size: 0.12rem;
    color: #8d8d8d;
    line-height: 0.17rem;
    margin-top: 0.02rem;
  }

  .unikname {
    display: flex;
    align-items: center;
    position: relative;

    .grade {
      margin-right: 0.05rem;
    }

    .live_icon {
      width: 0.3rem;
      height: 0.12rem;
      margin-left: 0.06rem;
    }

    .why {
      padding: 0 0.08rem;
      position: relative;
    }

    .name {
      // width: 1.1rem;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      // width: 70px;
      max-width: 1.58rem;
    }

    img {
      width: 0.18rem;
      height: 0.18rem;
      margin-left: 0.02rem;
    }

    .level_alert {
      position: absolute;
      top: 0.12rem;
      // left: 0.13rem;
      left: -94px;
      width: 2.3rem;
      height: 2.5rem;
      // background: linear-gradient(180deg, #FFFFFF 0%, #FFECEC 100%);
      // box-shadow: 0px 2px 14px 0px rgba(0,0,0,0.15);
      // border: 1px solid #FFA6A6;
      z-index: 88;
      padding: 0.3rem 0.3rem 0.14rem 0.3rem;
      background-image: url("../../assets/img/level_bg.png");
      background-size: cover;
      background-repeat: no-repeat;
      z-index: 88;

      .san_ji {
        // border-top: 10px solid transparent;
        // border-bottom: 10px solid rgba(255, 236, 236, 1);
        // border-left: 10px solid transparent;
        // border-right: 10px solid transparent;
        // width: 0;
        // height: 0;
        // position: absolute;
        // left: 101px;
        // top: -9px;
      }

      .tit {
        font-size: 0.12rem;
        font-weight: 400;
        color: #666666;
      }

      .level_in {
        font-size: 0.14rem;
        font-weight: 400;
        color: #fe6884;
        line-height: 0.3rem;
        display: flex;
        justify-content: space-between;
        align-items: center;

        span:nth-child(2) {
          color: #641706;
          text-align: left;
        }
      }
    }
  }

  .head_setting {
    width: 0.8rem;
    padding-top: 0.14rem;
    position: relative;
    height: 0.7rem;
    z-index: 2;
    position: absolute;
    right: 0px;
    padding-left: 0.3rem;

    img {
      width: 0.3rem;
      height: 0.3rem;
      background-color: #36363633;
      border-radius: 50%
    }
  }

  // 用户登录
  .user_login {
    padding-top: 0.5rem;
  }

  .head_avatar {
      width: 160px;
      height: 160px;    
      background-size: 100% 100%;
      border-radius: 40px;
    }

  .head_news {
    width: 3.43rem;
    height: 0.63rem;
    margin-top: 0.23rem;
    background-size: 100% 100%;
    padding: 0 0.14rem;
    color: #fff;
    text-align: center;

    .f18 {
      font-weight: bold;
      color: #000000;
    }

    .f12 {
      color: rgba(0, 0, 0, 0.45);
    }
  }
}

.card_padding {
  // padding: 0.12rem 0 0 0 !important;
}

.open_membership {
  font-weight: 400;
  font-size: 0.12rem;
  color: #666666;
  margin-right: 0.08rem;
}

.messagenum {
  width: 0.2rem;
  height: 0.16rem;
  background: #e61537;
  border-radius: 0.8rem;
  font-size: 0.1rem;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 500;
  color: #ffffff;
  text-align: center;
  line-height: 0.16rem;
  margin-right: 0.08rem;
}

.stats-section{
  padding: 0 0.16rem;
}

.card {
  width: 100%;
  margin: 40px auto 0;  
  color: #2d2d2d;
  .card_wrap {        
    .card_wrap_list {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-gap: 0.14rem;
    }
    .card_wrap_list_item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.12rem 0.14rem;
      p {
        font-weight: 500;
        font-size: 40px;
        color: #363636;
        &:nth-child(2) {
          font-size: 28px;
          color: #969696;
        }
      }
    }
  }

  .xian {
    width: 0.01rem;
    height: 0.64rem;
    background: #f2f2f2;
    margin: 0.15rem 0.16rem 0.07rem 0.1rem;
  }

  .card_img1 {
    width: 0.62rem;
    height: 0.6rem;
    // margin-top: 0.125rem;
    // margin-left: 0.1rem;
  }

  .card_img2 {
    width: 0.6rem;
    height: 0.6rem;
    // margin-left: 0.07rem;
    margin-top: 0.01rem;
    margin-right: 0.12rem;
  }
}

.menu_item {

  .left {
    width: 0.1rem;
  }

  .name {
    margin-left: 0.13rem;
  }

  .icon {
    width: 0.2rem;
  }
  .row_name{
    display: flex;
    align-items: center;

    .menu-badge {
      background: #F9412D;
      color: #fff;
      font-size: 0.11rem;
      min-width: 0.16rem;
      height: 0.16rem;
      border-radius: 0.08rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 0.06rem;
      padding: 0 0.04rem;
      font-weight: 600;
    }
  }
}

 //.menu_section {}

.top_menu {
  margin-bottom: 0.1rem;
  margin: 0 auto 40px;
  width: 692px;
  border-radius: 40px;
  display: flex;  
  justify-content: space-between;
  .top_menu_item {
    padding: 28px 34px;
    width: 332px;
    height: 160px;
    background-color: #ffffff;
    border-radius: 40px;
    text-align: left;
    .top_menu_item_desc {
      display: flex;      
      align-items: center;
      .icon {
        width: 60px;
        height: 60px;
        object-fit: cover;
        margin-right: 12px;
      }
      .name {
        font-weight: 500;
        font-size: 30px;
        color: #363636;
      }
    }
    .top_menu_item_notice {
      font-size: 22px;
      color: #B4B4B4;
      display: inline-flex;
      align-items: center;
      margin-top: 18px;
      img {
        height: 22px;
        margin-left: 2px;
      }
    }
  }
}

.menu_item {
  width: 692px;
  height: 130px;
  margin:0 auto;
  font-size: 0.14rem;
  color: #303133;
  display: flex;  
  align-items: center;
  background-color: #ffffff;
  padding: 45px 34px;
  box-sizing: border-box;
  &:first-child {
    border-radius: 40px 40px 0 0;
  }
  &:last-child {
    border-radius: 0 0 40px 40px;
  }
  .flex-y-center {
    width: 100%;
  }

  .left {
    width: 48px;
  }

  .name {
    margin-left: 12px;
    font-size: 30px;
    color: #363636;
  }

  .icon {
    width: 48px;
  }
}
.head .flex-y-center {
  position: relative;
  
  .setInfo {
    font-size: 26px;
    color: #8F8F8F;
    display: flex;
    align-items: center;
    position: absolute;
    right: 18px;
    img {     
      height: 24px;
    }
  }
}
</style>
