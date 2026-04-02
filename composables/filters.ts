import { useI18n } from 'vue-i18n';
import { formatTime } from './utils';

/**
 * 过滤体育比赛状态
 * @param item 比赛数据项
 * @param gameId 当前选中的游戏ID
 * @returns 格式化后的状态文本
 */
export const stateFilter = (item: any, gameId: number) => {
  const { t } = useI18n();
  let str = "";
  let MAP = {} as any;

  // 篮球
  if (item.gameId === 201 || gameId === 201) {
    MAP = {
      0: t("未开始"),
      5: t("延期"),
      10: t("未开始"),
      11: `${t('第一节')} ${formatTime(item.gameTime)}`,
      12: t("第一节 已结束"),
      13: `${t('第二节')} ${formatTime(item.gameTime)}`,
      14: t("第二节 已结束"),
      15: `${t('第三节')} ${formatTime(item.gameTime)}`,
      16: t("第三节 已结束"),
      17: `${t('第四节')} ${formatTime(item.gameTime)}`,
      19: `${t('加时')} ${formatTime(item.gameTime)}`,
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
  if (item.gameId === 202 || gameId === 202) {
    MAP = {
      0: t("未开始"),
      5: t("延期"),
      10: t("未开始"),
      11: `${item.gameTime}`,
      12: t("半场结束"),
      13: `${t('下半场')}${item.gameTime}`,
      15: `90+`,
      17: t('加时中'),
      19: t("点球中"),
      20: t("已结束"),
    };
    if ((item.state === 11 || item.state === 13) && item.gameTime == 0) {
      str = t("进行中");
    } else if (item.state === 13 && item.gameTime >= 90) {
      str = t("下半场90+");
    } else {
      str = MAP[item.state];
    }
  }

  // 203网球
  if (item.gameId === 203) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      11: t('第一盘'),
      12: t('第二盘'),
      13: t('第二盘'),
      20: t('完场'),
    };
    str = MAP[item.state];
  }

  // 204斯诺克
  if (item.gameId === 204) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      20: t('完场'),
    };
    str = MAP[item.state];
  }

  // 205棒球
  if (item.gameId === 205) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      11: t('第一局上'),
      12: t('第一局下'),
      13: t('第二局上'),
      14: t('第二局下'),
      15: t('第三局上'),
      16: t('第三局下'),
      17: t('第四局上'),
      18: t('第四局下'),
      19: t('第五局上'),
      20: t('第五局下'),
      21: t('第六局上'),
      22: t('第六局下'),
      23: t('第七局上'),
      24: t('第七局下'),
      25: t('第八局上'),
      26: t('第八局下'),
      27: t('第九局上'),
      28: t('第九局下'),
      29: t('第十局上'),
      30: t('第十局下'),
      31: t('第十一局上'),
      32: t('第十一局下'),
      33: t('第十二局上'),
      34: t('第十二局下'),
      40: t('完场'),
    };
    str = MAP[item.state];
  }

  // 206排球
  if (item.gameId === 206) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      11: t('第一局'),
      12: t('第二局'),
      13: t('第三局'),
      14: t('第四局'),
      15: t('第五局'),
      20: t('完场'),
    };
    str = MAP[item.state];
  }

  // 207羽毛球
  if (item.gameId === 207) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      11: t('第一局'),
      12: t('第二局'),
      13: t('第三局'),
      20: t('完场'),
    };
    str = MAP[item.state];
  }

  // 208乒乓球
  if (item.gameId === 208) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      11: t('第一局'),
      12: t('第二局'),
      13: t('第三局'),
      14: t('第四局'),
      15: t('第五局'),
      20: t('完场'),
    };
    str = MAP[item.state];
  }

  // 209美式足球
  if (item.gameId === 209) {
    MAP = {
      0: t('进行中'),
      10: t('未开始'),
      11: t('第一节'),
      12: t('第二节'),
      13: t('第三节'),
      14: t('第四节'),
      20: t('完场'),
    };
    str = MAP[item.state];
  }

  return str;
};

/**
 * 获取按字母分组的联赛列表
 * @param leagues 联赛数据数组
 * @returns 按字母分组的联赛数据
 */
export const getLetterGroupedLeagues = (leagues: any[]) => {
  // 创建字母分组模板
  const letter = [
    { firstLetter: "A", list: [] },
    { firstLetter: "B", list: [] },
    { firstLetter: "C", list: [] },
    { firstLetter: "D", list: [] },
    { firstLetter: "E", list: [] },
    { firstLetter: "F", list: [] },
    { firstLetter: "G", list: [] },
    { firstLetter: "H", list: [] },
    { firstLetter: "I", list: [] },
    { firstLetter: "J", list: [] },
    { firstLetter: "K", list: [] },
    { firstLetter: "L", list: [] },
    { firstLetter: "M", list: [] },
    { firstLetter: "N", list: [] },
    { firstLetter: "O", list: [] },
    { firstLetter: "P", list: [] },
    { firstLetter: "Q", list: [] },
    { firstLetter: "R", list: [] },
    { firstLetter: "S", list: [] },
    { firstLetter: "T", list: [] },
    { firstLetter: "U", list: [] },
    { firstLetter: "V", list: [] },
    { firstLetter: "W", list: [] },
    { firstLetter: "X", list: [] },
    { firstLetter: "Y", list: [] },
    { firstLetter: "Z", list: [] }
  ];

  // 将联赛按首字母分组
  leagues.map((league: any) => {
    letter.map((letterGroup: any) => {
      if (letterGroup.firstLetter === league.firstLetter) {
        letterGroup.list.push(league);
      }
    });
  });

  return letter;
};