import icon_duijiang from "../assets/h5/icon_duijiang.svg"
import icon_email from "../assets/img/email@2x.png"

// 用户配置数据
export const getActions = () => [
  {
    text: "中文",
    img: "https://img.pandascore.live/static/中国@2x.png",
    type: "zh_CN",
  },
  {
    text: "（中文）繁體",
    img: "https://img.pandascore.live/static/中国@2x.png",
    type: "zh_tw",
  },
  {
    text: "English",
    img: "https://img.pandascore.live/static/English@2x.png",
    type: "en_US",
  },
  {
    text: "Português",
    img: "https://img.pandascore.live/static/巴西语@2x.png",
    type: "pt",
  },
  {
    text: "Tiếng Việt",
    img: "https://img.pandascore.live/static/越南语@2x.png",
    type: "vi",
  },
  // {
  //   text: '日本語',
  //   img: 'https://img.pandascore.live/static/日文@2x.png',
  //   type: 'jp'
  // },
];

export const getMenuList = () => [
  {
    name: "会员中心",
    icon: "https://img.pandascore.live/static/member5.png",
    url: "/expert/member",
  },
  {
    name: "我的消息",
    icon: "https://img.pandascore.live/static/kPlEqzQeIILVJ7Lq7YpM__66_69.png",
    url: "/expert/MyMessege",
  },
  {
    name: "主播中心",
    icon: "https://img.pandascore.live/static/Dfa507vNjtr-iWAFy3L1X_48_48.png",
    url: "/user/newAnchorCenter",
  },
  {
    name: "语言切换",
    icon: "https://img.pandascore.live/static/lang_user.png",
    url: "/user/lang",
  },
  {
    name: "我的方案",
    icon: "https://img.pandascore.live/static/uT8h3Zx-cakkG9cL2c-MX_100_100.png",
    url: "/user/programme",
  },
  // {
  //   name: "专家号",
  //   icon: "https://img.pandascore.live/static/XcWXcK-zidgvFhaDWE15m_72_69.png",
  //   url: "/expert/apply",
  // },

  {
    name: "金币商城",
    icon: "https://img.pandascore.live/static/170919040238571966.png",
    url: "/shopping",
  },
  // {
  //   name: "我的兑换",
  //   icon: "https://img.pandascore.live/static/170919034754451581.png",
  //   url: "/user/redemption",
  // },
  {
    name: "关于我们",
    icon: "https://img.pandascore.live/static/iPxR3oRtGYagAlDDY1HsJ_66_69.png",
    url: "/expert/about",
  },
  {
    name: "在线客服",
    icon: "https://img.pandascore.live/static/170919034754451581.png",
    url: "/user/chart",
  },
];

export const getLevelList = () => [
  {
    level: "LV.1～LV.5",
    des: "未充值",
  },
  {
    level: "LV.6",
    des: "充值10cny",
  },
  {
    level: "LV.7",
    des: "充值200cny",
  },
  {
    level: "LV.8",
    des: "充值1000cny",
  },
  {
    level: "LV.9",
    des: "充值3000cny",
  },
  {
    level: "LV.10",
    des: "充值10000cny",
  },
];
// 上部分菜单：我的发单，已购神单，关注赛事，已购方案
export const getTopMenuList = () => [
  // {
  //   name: "民间神单",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon04.png",
  //   url: "/civilian-picks",
  // },  
  {
    name: "我的方案",
    icon: 'https://file.okayscore.com/h5_help/icon_fangan.png',
    url: "/user/history",
    notice: "查看方案记录",
  },
  {
    name: "赛果大厅",
    icon: 'https://file.okayscore.com/h5_help/icon_saiguo.png',
    url: "/match-result",
    notice: "更多赛果",
  },
  // {
  //   name: "我的发单",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon03.png",
  //   url: "/user/myOrders",
  // },
  // {
  //   name: "已购神单",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon04.png",
  //   url: "/user/purchasedOrders",
  // },
  // {
  //   name: "关注赛事",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon05.png",
  //   url: "/user/followedMatches",
  // },
  // {
  //   name: "已购方案",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon06.png",
  //   url: "/user/programme",
  // },
];
// 下部分菜单：作者入驻，投诉与建议，客服电话，在线客服，常见问题
export const getBottomMenuList = () => [
  // {
  //   name: "投诉与建议",
  //   icon: 'https://file.okayscore.com/h5_help/icon_fankui.png',
  //   url: "/user/feedback",
  // },
  {
    name: "用户兑奖",
    icon: icon_duijiang,
    url: "/buyRecord/redeem",
    badge: 0,
  },
  {
    name: "下单返利",
    icon: 'https://file.okayscore.com/uicon/icon_fanli@2x.png',
    url: "/user/cashback",
    badge: 0,
  },
  {
    name: "推广任务",
    icon: 'https://file.okayscore.com/uicon/tuiguang@2x.png',
    url: "/user/acount",
    badge: 0,
  },
   {
    name: "推广分享",
    icon: 'https://file.okayscore.com/uicon/share@2x.png',
    url: "/user/promotionShare",
    badge: 0,
  },
   {
    name: "银行卡配置",
    icon: 'https://file.okayscore.com/uicon/bank@2x.png',
    url: "/bank",
    badge: 0,
  },
    {
    name: "我的邮件",
    icon: icon_email,
    url: "/user/mail",
    badge: 0,
  },
  {
    name: "联系我们",
    icon: "https://file.okayscore.com/uicon/kefu@2x.png",
    url: "/user/tel", // 假设的客服电话
  },
  // {
  //   name: "常见问题",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon11.png",
  //   url: "/user/faq",
  // },
  {
    name: "帮助中心",
    icon: 'https://file.okayscore.com/uicon/bangzhu@2x.png',
    url: "/help",
  }
  // {
  //   name: "在线客服",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon10.png",
  //   url: "/user/chart",
  // },
  // {
  //   name: "常见问题",
  //   icon: "https://file.okayscore.com/icon/UI_mine_home_icon11.png",
  //   url: "/user/faq",
  // },
];
