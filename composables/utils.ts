// 格式化'分:秒'
export const formatTime = (time: number) => {
  const mm = Math.floor(time / 60) >= 10 ? Math.floor(time / 60) : `0${Math.floor(time / 60)}`;
  const ss = Math.floor(time % 60) >= 10 ? Math.floor(time % 60) : `0${Math.floor(time % 60)}`;
  return `${mm}:${ss}`;
};

// 时间处理
export const formatDate = (timestamp: number) => {
  const { t } = useI18n();

  const now = Math.floor(Date.now() / 1000); // 当前时间的秒级时间戳
  const diff = now - timestamp;

  const minute = 60;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  const month = 30 * day;
  const year = 365 * day;

  if (diff < 1) {
    return t("刚刚发表");
  } else if (diff < minute) {
    return `${diff}${t('秒前')}`;
  } else if (diff < hour) {
    const minutes = Math.floor(diff / minute);
    return `${minutes}${t('分钟前')}`;
  } else if (diff < day) {
    const hours = Math.floor(diff / hour);
    return `${hours}${t('小时前')}`;
  } else if (diff < week) {
    const days = Math.floor(diff / day);
    return `${days}${t('天前')}`;
  } else if (diff < month) {
    const weeks = Math.floor(diff / week);
    return `${weeks}${t('周前')}`;
  } else if (diff < year) {
    const months = Math.floor(diff / month);
    return `${months}${t('个月前')}`;
  } else {
    const years = Math.floor(diff / year);
    return `${years}${t('年前')}`;
  }
};
// 格式化'星期几'
export const formatDay = (time: number) => {
  const dayjs = useDayjs();
  let val = "";
  switch (dayjs.unix(time).day()) {
    case 1:
      val = "一";
      break;
    case 2:
      val = "二";
      break;
    case 3:
      val = "三";
      break;
    case 4:
      val = "四";
      break;
    case 5:
      val = "五";
      break;
    case 6:
      val = "六";
      break;
    case 0:
      val = "日";
      break;
  }
  return val;
};

// 今天时间处理
export const formatTimestamp = (timestampInSeconds: any) => {
  const timestampInMilliseconds = timestampInSeconds * 1000;
  const date = new Date(timestampInMilliseconds);
  const today = new Date();
  // 判断是否是今天
  if (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  ) {
    // 如果是今天，则返回HH:mm格式
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `今天 ${hours}:${minutes}`;
  } else {
    // 如果不是今天，则返回MM-dd HH:mm格式
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
  }
}
// gameid 
export const handleGameIdList = (val: any) => {
  const list = [
    {
      "gameId": 202,
      "name": "足球",
      "logo": "https://img.pandascore.live/game/football.png",
      "abbr": "Soccer",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608379455216397.jpg",
    },
    {
      "gameId": 201,
      "name": "篮球",
      "logo": "https://img.pandascore.live/game/basketball.png",
      "abbr": "rebounds",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608380428429666.jpg",
    },
    {
      "gameId": 1,
      "name": "英雄联盟",
      "logo": "https://img.pandascore.live/game/lol.png",
      "abbr": "lol",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608375098509877.jpg",
    },
    {
      "gameId": 14,
      "name": "无畏契约",
      "logo": "https://img.pandascore.live/game/valorant.png",
      "abbr": "valorant",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608519105314585.jpg",
    },
    {
      "gameId": 4,
      "name": "Dota2",
      "logo": "https://img.pandascore.live/game/dota2.png",
      "abbr": "dota2",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608377896255411.jpg",
    },
    {
      "gameId": 2,
      "name": "CS:GO",
      "logo": "https://img.pandascore.live/game/csgo.png",
      "abbr": "cs:go",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608376026133692.jpg",
    },
    {
      "gameId": 210,
      "name": "板球",
      "logo": "https://img.pandascore.live/game/cricket.png",
      "abbr": "cricket",
      "backgroundImgUrl": "https://img.pandascore.live/default/170616815729013339.jpg",
    },
    {
      "gameId": 3,
      "name": "王者荣耀",
      "logo": "https://img.pandascore.live/game/kog.png",
      "abbr": "kog",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608376882148355.jpg",
    },
    {
      "gameId": 7,
      "name": "LOL手游",
      "logo": "https://img.pandascore.live/game/lol_mobile.png",
      "abbr": "lolmobile",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608386956501865.jpg",
    },
    {
      "gameId": 203,
      "name": "网球",
      "logo": "https://img.pandascore.live/game/Tennis.png",
      "abbr": "tennis",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608449236460093.jpg",
    },
    {
      "gameId": 204,
      "name": "斯诺克",
      "logo": "https://img.pandascore.live/game/snooker.png",
      "abbr": "snooker",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608450500943855.jpg",
    },
    {
      "gameId": 205,
      "name": "棒球",
      "logo": "https://img.pandascore.live/game/baseball.png",
      "abbr": "baseball",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608487242260305.jpg",
    },
    {
      "gameId": 209,
      "name": "美式足球",
      "logo": "https://img.pandascore.live/game/american_football.png",
      "abbr": "americanfootball",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608493328148204.jpg",
    },
    {
      "gameId": 206,
      "name": "排球",
      "logo": "https://img.pandascore.live/game/volleyball.png",
      "abbr": "volleyball",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608489320579299.jpg",
    },
    {
      "gameId": 208,
      "name": "乒乓球",
      "logo": "https://img.pandascore.live/game/table_tennis.png",
      "abbr": "tabletennis",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608491735093540.jpg",
    },
    {
      "gameId": 207,
      "name": "羽毛球",
      "logo": "https://img.pandascore.live/game/badminton.png",
      "abbr": "badminton",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608490480742937.jpg",
    },
    {
      "gameId": 28,
      "name": "街霸5",
      "logo": "https://img.pandascore.live/game/SF.png",
      "abbr": "街霸5",
      "backgroundImgUrl": "https://img.pandascore.live/default/170616787951717851.jpg",
    },
    {
      "gameId": 27,
      "name": "梦三国2",
      "logo": "https://img.pandascore.live/game/MUC.png",
      "abbr": "梦三国2",
      "backgroundImgUrl": "https://img.pandascore.live/default/170616789072954064.jpg",
    },
    {
      "gameId": 26,
      "name": "永劫无间",
      "logo": "https://img.pandascore.live/game/naraka.png",
      "abbr": "naraka",
      "backgroundImgUrl": "https://img.pandascore.live/default/170616824941291849.jpg",
    },
    {
      "gameId": 25,
      "name": "无尽对决",
      "logo": "https://img.pandascore.live/game/MobileLegends.png",
      "abbr": "mobilelegends",
      "backgroundImgUrl": "https://img.pandascore.live/default/170616866818288514.jpg",
    },
    {
      "gameId": 24,
      "name": "传说对决",
      "logo": "https://img.pandascore.live/game/aov.png",
      "abbr": "aov",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608513816548837.jpg",
    },
    {
      "gameId": 23,
      "name": "魔兽争霸",
      "logo": "https://img.pandascore.live/game/wow3.png",
      "abbr": "wow3",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608512790896236.jpg",
    },
    {
      "gameId": 22,
      "name": "NBA2K",
      "logo": "https://img.pandascore.live/game/nba2k.png",
      "abbr": "nba2k",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608511379431783.jpg",
    },
    {
      "gameId": 21,
      "name": "炉石传说",
      "logo": "https://img.pandascore.live/game/hearthstone.png",
      "abbr": "hearthstone",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608510436144078.jpg",
    },
    {
      "gameId": 20,
      "name": "彩虹六号",
      "logo": "https://img.pandascore.live/game/rainbow6.png",
      "abbr": "rainbow6",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608509226789763.jpg",
    },
    {
      "gameId": 19,
      "name": "火箭联盟",
      "logo": "https://img.pandascore.live/game/rocketLeagues.png",
      "abbr": "rocketleagues",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608507313629876.jpg",
    },
    {
      "gameId": 18,
      "name": "星际争霸",
      "logo": "https://img.pandascore.live/game/starCraft2.png",
      "abbr": "starcraft2",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608506014116302.jpg",
    },
    {
      "gameId": 17,
      "name": "守望先锋",
      "logo": "https://img.pandascore.live/game/overWatch.png",
      "abbr": "overwatch",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608505018005489.jpg",
    },
    {
      "gameId": 16,
      "name": "穿越火线",
      "logo": "https://img.pandascore.live/game/cf.png",
      "abbr": "cf",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608503719292485.jpg",
    },
    {
      "gameId": 15,
      "name": "MMA",
      "logo": "https://img.pandascore.live/game/mma.png",
      "abbr": "mma",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608517943018884.jpg",
    },
    {
      "gameId": 9,
      "name": "fifa",
      "logo": "https://img.pandascore.live/game/fifa.png",
      "abbr": "fifa",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608520018919428.jpg",
    },
    {
      "gameId": 8,
      "name": "使命召唤",
      "logo": "https://img.pandascore.live/game/codmw.png",
      "abbr": "codmw",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608521246525078.jpg",
    },
    {
      "gameId": 6,
      "name": "和平精英",
      "logo": "https://img.pandascore.live/game/hpjy.png",
      "abbr": "pubgmobile",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608528018917068.jpg",
    },
    {
      "gameId": 5,
      "name": "绝地求生",
      "logo": "https://img.pandascore.live/game/PUBG.png",
      "abbr": "pubg",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608658564214139.jpg",
    },
    {
      "gameId": 0,
      "name": "电竞其他",
      "logo": "https://img.pandascore.live/default/171921300074342981.jpg",
      "abbr": "pubg",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608658564214139.jpg",
    },
    {
      "gameId": 200,
      "name": "体育其他",
      "logo": "https://img.pandascore.live/default/171921282835326787.jpg",
      "abbr": "pubg",
      "backgroundImgUrl": "https://img.pandascore.live/default/170608658564214139.jpg",
    }
  ]
  if (Array.isArray(val)) {
    return val.map(item => list.find(it => it.gameId === item))
  } else {
    let key = 'gameId'
    if (typeof val === 'string') key = 'abbr'
    return list.find(it => it[key] === val)
  }
}
export const handLevelList = (val: any) => {
  const list = [
    {
      "level": 1,
      "logo": "https://img.pandascore.live/static/VIP1.png",
    },
    {
      "level": 2,
      "logo": "https://img.pandascore.live/static/VIP2.png",
    },
    {
      "level": 3,
      "logo": "https://img.pandascore.live/static/VIP3.png",
    },
    {
      "level": 4,
      "logo": "https://img.pandascore.live/static/VIP4.png",
    },
    {
      "level": 5,
      "logo": "https://img.pandascore.live/static/VIP5.png",
    },
    {
      "level": 6,
      "logo": "https://img.pandascore.live/static/VIP6.png",
    },
    {
      "level": 7,
      "logo": "https://img.pandascore.live/static/VIP7.png",
    },
    {
      "level": 8,
      "logo": "https://img.pandascore.live/static/VIP8.png",
    },
    {
      "level": 9,
      "logo": "https://img.pandascore.live/static/VIP9.png",
    },
    {
      "level": 10,
      "logo": "https://img.pandascore.live/static/VIP10.png",
    },
  ]
  if (Array.isArray(val)) {
    return val.map(item => list.find(it => it.level === item))
  } else {
    let key = 'level'
    if (typeof val === 'string') key = 'level'
    return list.find(it => it[key] === val)
  }
}