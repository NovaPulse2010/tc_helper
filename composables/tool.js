/**
 * 竞彩选择项转换对应的玩法
 * @param {number} id
 */
const convertplay = function (id, type) {
  if (type == "jczq") {
    if (id <= 2) {
      return "HAD";
    }
    if (id >= 3 && id <= 5) {
      return "HHAD";
    }
    if (id >= 6 && id <= 36) {
      return "CRS";
    }
    if (id >= 37 && id <= 45) {
      return "HAFU";
    }
    if (id >= 46 && id <= 53) {
      return "TTG";
    }
  }
  if (type == "jclq") {
    if (id <= 1) {
      return "MNL";
    }
    if (id >= 2 && id <= 3) {
      return "HDC";
    }
    if (id >= 4 && id <= 5) {
      return "HILO";
    }
    if (id >= 6 && id <= 17) {
      return "WNM";
    }
  }
  if (type == "bjdc") {
    return "";
  }
};

/**
 * 注数计算
 * @param {Array} arr
 * @param {string} str
 * @returns {number}
 */
const ComputeNote = function (arr, str) {
  console.log(arr, str);
  // 参数类型检查和有效性验证
  if (!Array.isArray(arr) || typeof str !== "string" || str.trim() === "") {
    console.warn("ComputeNote: Invalid parameters");
    return 0;
  }

  var Note = 0; //总的注数

  // 定义过关方式映射表，便于维护和扩展
  const seriesTypes = [
    { key: "单关", num: 1 },
    { key: "1单关1", num: 1 },
    { key: "2串1", num: 2 },
    { key: "3串1", num: 3 },
    { key: "4串1", num: 4 },
    { key: "5串1", num: 5 },
    { key: "6串1", num: 6 },
    { key: "7串1", num: 7 },
    { key: "8串1", num: 8 },
    { key: "9串1", num: 9 },
    { key: "10串1", num: 10 },
    { key: "11串1", num: 11 },
    { key: "12串1", num: 12 },
    { key: "13串1", num: 13 },
    { key: "14串1", num: 14 },
    { key: "15串1", num: 15 },
  ];

  // 遍历过关方式，进行严格的字符串包含判断
  seriesTypes.forEach((type) => {
    str.split(",").forEach((item) => {
      if (item.trim() === type.key) {
        try {
          Note += NoteCompute(arr, type.num);
        } catch (error) {
          console.error(
            "ComputeNote: Error calling NoteCompute:",
            error.message
          );
        }
      }
    });
  });

  return Note;
};

/**
 * 奖金计算
 * @param {Array} arr1 //最大赔率数组
 * @param {Array} arr2 //最小赔率数组
 * @param {Any} str //
 * @returns {array}
 */
const ComputeBonus = function (arr1, arr2, str) {
  // 参数类型检查和有效性验证
  if (!Array.isArray(arr1) || !Array.isArray(arr2) || typeof str !== "string") {
    console.warn("ComputeBonus: Invalid parameters");
    return [{ max: 0, min: 0 }];
  }

  console.log(arr1, arr2);
  var maxlist = [];
  var minlist = [];

  // 定义过关方式映射表，便于维护和扩展
  const seriesTypes = [
    { key: "单关", handler: handleSingleGame },
    { key: "1单关1", handler: handleSingleGame },
    { key: "2串1", num: 2 },
    { key: "3串1", num: 3 },
    { key: "4串1", num: 4 },
    { key: "5串1", num: 5 },
    { key: "6串1", num: 6 },
    { key: "7串1", num: 7 },
    { key: "8串1", num: 8 },
    { key: "9串1", num: 9 },
    { key: "10串1", num: 10 },
    { key: "11串1", num: 11 },
    { key: "12串1", num: 12 },
    { key: "13串1", num: 13 },
    { key: "14串1", num: 14 },
    { key: "15串1", num: 15 },
  ];

  // 处理单关情况的辅助函数
  function handleSingleGame() {
    if (arr1[0] === arr2[0]) {
      maxlist.push(arr1[0]);
      minlist.push(0);
    } else {
      maxlist.push(arr1[0]);
      minlist.push(arr2[0]);
    }
  }

  // 遍历过关方式，进行严格的字符串包含判断
  seriesTypes.forEach((type) => {
    // 使用String.prototype.includes进行字符串包含检查
    str.split(",").forEach((item) => {
      if (item.trim() === type.key) {
        if (type.handler) {
          // 处理特殊情况如单关
          type.handler();
        } else if (
          type.num &&
          typeof BonusComputeMax === "function" &&
          typeof BonusComputeMin === "function"
        ) {
          // 处理常规串关
          maxlist.push(BonusComputeMax(arr1, type.num) * 2);
          minlist.push(BonusComputeMin(arr2, type.num) * 2);
        }
      }
    });
  });

  // 避免空数组判断错误，使用数组长度检查
  const data = [];
  if (maxlist.length === 0 || minlist.length === 0) {
    data.push({
      max: 0,
      min: 0,
    });
  } else {
    // 确保arrayMax和arrayMin函数存在
    const max = typeof arrayMax === "function" ? arrayMax(maxlist) : 0;
    const min = typeof arrayMin === "function" ? arrayMin(minlist) : 0;

    data.push({
      max: max,
      min: min,
    });
  }

  return data;
};

/**
 * 过关注数计算
 * @param {*} arr  //[5，2]
 * @param {*} num 	7
 * @returns {number} Note过关的注数
 */
const NoteCompute = (arr, num) => {
  var Note = 0; //总的注数
  var list = integerRange(arr, num);

  var note1 = 0; //
  var note2 = 0;

  for (var i = 0; i <= list.length - 1; i++) {
    var strtext = list[i].split("#");
    //删除第一个空白数组
    strtext.shift();

    for (var o = 0; o <= strtext.length - 1; o++) {
      if (o == 0) {
        note2 = parseInt(strtext[o]);
      } else {
        note2 = note2 * parseInt(strtext[o]);
      }
    }
    note1 = note1 + note2;
  }

  Note = Note + note1;

  return Note;
};

/**
 * 最大过关赔率计算
 * @param {*} arr
 * @param {*} num
 * @returns {number} Note过关的注数
 */
const BonusComputeMax = (arr, num) => {
  var Bonus = 0; //总的注数
  var list = integerRange(arr, num);

  var Bonus1 = 0; //
  var Bonus2 = 0;

  for (var i = 0; i <= list.length - 1; i++) {
    var strtext = list[i].split("#");
    //删除第一个空白数组
    strtext.shift();

    for (var o = 0; o <= strtext.length - 1; o++) {
      if (o == 0) {
        Bonus2 = strtext[o];
      } else {
        Bonus2 = Bonus2 * strtext[o];
      }
    }
    Bonus1 = Bonus1 + Bonus2;
  }

  Bonus = Bonus + Bonus1;
  return Bonus;
};

/**
 * 最小过关赔率计算
 * @param {*} arr
 * @param {*} num
 * @returns {number} Note过关的注数
 */
const BonusComputeMin = (arr, num) => {
  var Bonus = 0; //总的注数
  var array = [];
  var list = integerRange(arr, num);

  var Bonus1 = 0; //
  var Bonus2 = 0;

  for (var i = 0; i <= list.length - 1; i++) {
    var strtext = list[i].split("#");
    //删除第一个空白数组
    strtext.shift();

    for (var o = 0; o <= strtext.length - 1; o++) {
      if (o == 0) {
        Bonus2 = strtext[o];
      } else {
        Bonus2 = Bonus2 * strtext[o];
      }
    }
    array.push(Bonus2);
  }

  return arrayMin(array);
};

/**
 * 整数排列组合
 * @param {Array} arr
 * @param {number} num
 * @returns {array}
 */
const integerRange = (arr, num) => {
  var list = [];
  for (var i = 1; i <= Math.pow(2, arr.length) - 1; i++) {
    var k = 0;
    var str = "";
    var j = 1;
    var p = i;

    while (p != 0) {
      if (p % 2 === 1) {
        k = k + 1;
        str = str + "#" + arr[j - 1];
      }
      p = Math.trunc(p / 2);
      j = j + 1;
    }

    if (k == num) {
      list.push(str);
    }
  }

  return list;
};

/**
 * 足球竞彩金额计算 公式 注数*倍数*2
 * @param {*} Note
 * @param {*} Multiple
 */
const ComputeAmount = (Note, Multiple) => {
  return Note * Multiple * 2;
};

/**
 * 取数组中最小的值
 * @param {array} arrs
 * @returns {number}
 */
function arrayMin(arrs) {
  var min = arrs[0];
  for (var i = 1, ilen = arrs.length; i < ilen; i += 1) {
    if (arrs[i] < min) {
      min = arrs[i];
    }
  }
  return min;
}

/**
 * 取数组中最大的值
 * @param {array} arrs
 * @returns {number}
 */
function arrayMax(arrs) {
  var max = arrs[0];
  for (var i = 1, ilen = arrs.length; i < ilen; i++) {
    if (arrs[i] > max) {
      max = arrs[i];
    }
  }
  return max;
}

/**
 * 超出指定的长度显示...
 * @param {string} str
 * @param {number} limitLen
 */
function formatEllipsis(str = "", limitLen = 24) {
  let len = 0,
    reg = /[\x00-\xff]/, //半角字符的正则匹配
    strs = str.split(""),
    inx = strs.findIndex((s) => {
      len += reg.test(s) ? 1 : 2;
      if (len > limitLen) return true;
    });
  return inx === -1 ? str : str.substr(0, inx) + "...";
}

/**
 * 数组排序
 * @param {array} list
 * @returns {array}
 */
const ArraySort = (list) => {
  if (!Array.isArray(list)) return [];
  var list2 = list.slice().sort(function (a, b) {
    if (!a || !b) return 0;
    const am = typeof a === "string" ? a.match(/\d+(\.\d+)?/g) : null;
    const bm = typeof b === "string" ? b.match(/\d+(\.\d+)?/g) : null;
    var an = am && am[0] ? am[0] : "";
    var bn = bm && bm[0] ? bm[0] : "";
    if (an && bn) {
      if (parseFloat(an) > parseFloat(bn)) {
        return 1;
      } else if (parseFloat(an) < parseFloat(bn)) {
        return -1;
      } else {
        return a.localeCompare(b);
      }
    } else {
      return a.localeCompare(b);
    }
  });
  return list2;
};

/**
 * 取指定范围数量的随机数
 * @param {number} min //最小值
 * @param {number} max //最大值
 * @param {number} count //指定数量
 * @returns {array}
 */
const GetRandomArray = (min, max, count) => {
  let num = []; //定义一个空数组
  while (num.length < count) {
    //不断产生随机数字
    let ran = Math.floor(Math.random() * max + min);
    //Math.floor向上取整，Math.random产生0到1不包含1的随机数
    // 比如随机产生一个0.9，0.9*16=14.4，向上取整后就是15，在加1就是16
    // 所以上面这个表达式就是求1到16范围内的随机数
    if (num.find((x) => x === ran) === undefined) {
      // 去除重复元素
      // find方法，把数组的元素遍历，返回符合的元素，没有返回undefined，
      // 这里是如果数组里没有这个新产生的随机数，就把它加入数组
      num.push(ran);
    }
    // if(num.some(x=>x===ran)===false){
    // 用some方法也可以达到同样效果，
    // 如果有符合条件的元素返回true，没有返回false
    //  num.push(ran)
    // }
  }
  return num;
};

/**
 * 取元素组合数
 * @param {number} m //数组的数量
 * @param {number} n //取指定的数量
 * @return {number}
 */
const TakeMN = (m, n) => {
  var x = 1;
  for (var i = 1; i <= n; i++) {
    x = x * (m - i + 1);
  }
  var y = 1;
  for (var o = 1; o <= n; o++) {
    y = y * (n - o + 1);
  }

  return x / y;
};

/**
 * 将数字转换为万,万元,亿元,万亿
 * @param {number} num //需要转换的数字
 * @return {number}
 */
function unitConvert(num) {
  var moneyUnits = ["元", "万元", "亿元", "万亿"];
  var dividend = 10000;
  var curentNum = num;
  //转换数字
  var curentUnit = moneyUnits[0];
  //转换单位
  for (var i = 0; i < 4; i++) {
    curentUnit = moneyUnits[i];
    if (strNumSize(curentNum) < 5) {
      break;
    }
    curentNum = curentNum / dividend;
  }
  var m = { num: 0, unit: "" };
  m.num = curentNum.toFixed(2);
  m.unit = curentUnit;
  return m;

  function strNumSize(tempNum) {
    var stringNum = tempNum.toString();
    var index = stringNum.indexOf(".");
    var newNum = stringNum;
    if (index != -1) {
      newNum = stringNum.substring(0, index);
    }
    return newNum.length;
  }
}

/**
 * 数字数组排序 --递归算法
 * @param {array} arr //需要转换的数字
 * @return {arr}
 */
var quickSort = function (arr) {
  if (arr.length <= 1) {
    return arr;
  }
  var index = Math.floor(arr.length / 2);
  var middle = arr.splice(index, 1)[0];
  var left = [];
  var right = [];
  for (var i = 0; i < arr.length; i++) {
    if (arr[i] < middle) {
      left.push(arr[i]);
    } else {
      right.push(arr[i]);
    }
  }
  return quickSort(left).concat([middle], quickSort(right)); // 递归
};

/**
 * 获取手机屏幕高度
 * @return {number}
 */
const scrollH = () => {
  let sys = uni.getSystemInfoSync();
  let winWidth = sys.windowWidth;
  let winrate = 750 / winWidth;
  let winHeight = parseInt(sys.windowHeight * winrate);
  //console.log('winHeight',winHeight)
  return winHeight;
};

/**
 * 玩法类型转化
 **/
const playType = (value) => {
  var list = [
    "竞彩足球",
    "竞彩篮球",
    "胜负过关",
    "北京单场",
    "大乐透",
    "排列三",
    "排列五",
    "七星彩",
    "任选九",
    "胜负彩",
    "双色球",
    "七乐彩",
    "快乐八",
    "福彩3D",
  ];
  var index = list.findIndex((item) => item == value);
  return index;
};

const ganmeId = (title) => {
  //玩法id转换
  var list = [
    "竞彩足球",
    "竞彩篮球",
    "胜负过关",
    "北京单场",
    "大乐透",
    "排列三",
    "排列五",
    "七星彩",
    "任选九",
    "胜负彩",
    "双色球",
    "七乐彩",
    "快乐八",
    "福彩3D",
  ];
  return list.indexOf(title);
};
//取最小投注截止时间
const minTiem = (e) => {
  const counter = useCounterStore(); //状态管理
  const TiemData = [];
  for (var i = 0; i < e.length; i++) {
    if (!e[i].orderDeadline || typeof e[i].orderDeadline !== "string") continue;
    var newTime = e[i].orderDeadline.split("-");
    var initTime = newTime.join("/");
    TiemData.push(new Date(initTime) / 1000);
  }
  if (TiemData.length === 0) return 0;
  var newMin = new Date(Math.min(...TiemData) * 1000);
  newMin.setMinutes(newMin.getMinutes() + Number(counter.gameAstrict.advance));
  return newMin.getTime() / 1000;
};
//取最大比赛时间
const maxTiem = (e) => {
  const counter = useCounterStore(); //状态管理
  const TiemData = [];
  for (var i = 0; i < e.length; i++) {
    if (!e[i].gameDeadline || typeof e[i].gameDeadline !== "string") continue;
    var newTime = e[i].gameDeadline.split("-");
    var initTime = newTime.join("/");
    TiemData.push(new Date(initTime) / 1000);
  }
  if (TiemData.length === 0) return 0;
  var newMax = new Date(Math.max(...TiemData) * 1000);
  newMax.setMinutes(newMax.getMinutes() + Number(counter.gameAstrict.advance));
  return newMax.getTime() / 1000;
};
const addTime = (time) => {
  const counter = useCounterStore(); //状态管理
  var newTime = new Date(time * 1000);
  newTime.setMinutes(
    newTime.getMinutes() + Number(counter.gameAstrict.advance)
  );
  return newTime.getTime() / 1000;
};

//每三位数加0
const toThousands = (num) => {
  var num = (num || 0).toString(),
    result = "";
  while (num.length > 3) {
    result = "," + num.slice(-3) + result;
    num = num.slice(0, num.length - 3);
  }
  if (num) {
    result = num + result;
  }
  return result;
};

// 中间部分*
/**
 * str : 字符串
 * frontLen : 头要几位
 * endLen : 尾要几位
 **/
const hidden = (str, frontLen, endLen) => {
  //str：要进行隐藏的变量  frontLen: 前面需要保留几位    endLen: 后面需要保留几位
  var len = str.length - frontLen - endLen;
  var xing = "";
  for (var i = 0; i < len; i++) {
    xing += "*";
  }
  return str.substring(0, frontLen) + xing + str.substring(str.length - endLen);
};

//格式化时间
/*
	dtStr : 啥都可以
	e : 格式化类型
 */
const dateFormat = (dtStr, e) => {
  const dt = new Date(dtStr);

  function padZero(n) {
    return n > 9 ? n : "0" + n;
  }
  //年月日 时分秒
  const y = dt.getFullYear();
  const m = padZero(dt.getMonth() + 1);
  const d = padZero(dt.getDate());

  const hh = padZero(dt.getHours());
  const mm = padZero(dt.getMinutes());
  const ss = padZero(dt.getSeconds());

  if (e == 1) {
    return y + "/" + m + "/" + d;
  } else if (e == 2) {
    return hh + ":" + mm;
  } else {
    return y + "/" + m + "/" + d + " " + hh + ":" + mm + ":" + ss;
  }
};
const objectOrder = (obj) => {
  //排序的函数（解决for in的key值混乱的问题）
  var newkey = Object.keys(obj).sort(); //先用Object内置类的keys方法获取要排序对象的属性名，再利用Array原型上的sort方法对获取的属性名进行排序，newkey是一个数组
  var newObj = {}; //创建一个新的对象，用于存放排好序的键值对
  for (var i = 0; i < newkey.length; i++) {
    //遍历newkey数组
    newObj[newkey[i]] = obj[newkey[i]]; //向新创建的对象中按照排好的顺序依次增加键值对
  }
  return newObj; //返回排好序的新对象
};

//根据订单状态数值，返回状态标题
function orderState(e) {
  var viewdata = [
    "认购中",
    "待接单",
    "待出票",
    "玩家撤销",
    "店主撤销",
    "系统撤销",
    "待开奖",
    "待中奖",
    "未中奖",
    "待派奖",
    "已派奖",
    "已流单",
  ];
  return viewdata[e];
}

/**
 * 判断是否json
 * @param $string
 * @returns {boolean}
 */
function isJson(string) {
  //json转字符串
  try {
    if (typeof JSON.parse(string) == "string") {
      return JSON.parse(string);
    }
    return string;
  } catch (e) {
    return string;
  }
}

//敏感词
const sensitiveWordsArray = [
  "加",
  "加我",
  "联系",
  "wx",
  "微信",
  "你妹的",
  "你大爷",
  "傻",
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
];
/**
 * 检测
 * @param {String} str 检测的字符
 * @return {Boolean} 是否存在敏感词
 * */
function flition(str) {
  for (let i = 0; i < sensitiveWordsArray.length; i++) {
    for (let j = 0; j <= str.length - sensitiveWordsArray[i].length; j++) {
      //根据敏感字符个数截取str的字符进行判断
      if (
        sensitiveWordsArray[i] ==
        str.slice(j, j + sensitiveWordsArray[i].length)
      ) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 替换
 * @param {String} str 检测的字符
 * @param {String} char 替换的字符
 * @return {String} 替换后的文字
 */
function replace(str, char) {
  //str: 需要进行替换的字符串
  //char: 需要替换的字符
  //遍历敏感词库
  for (let i = 0; i < sensitiveWordsArray.length; i++) {
    for (let j = 0; j <= str.length - sensitiveWordsArray[i].length; j++) {
      //根据敏感字符个数截取str的字符进行判断
      if (
        sensitiveWordsArray[i] ==
        str.slice(j, j + sensitiveWordsArray[i].length)
      ) {
        let c = "";
        for (let k = 0; k < sensitiveWordsArray[i].length; k++) {
          c += char;
        }
        str =
          str.slice(0, j) + c + str.slice(j + sensitiveWordsArray[i].length);
      }
    }
  }
  return str;
}

export {
  convertplay,
  ComputeNote,
  integerRange,
  ComputeAmount,
  ComputeBonus,
  arrayMin,
  arrayMax,
  formatEllipsis,
  ArraySort,
  GetRandomArray,
  TakeMN,
  NoteCompute,
  unitConvert,
  quickSort,
  scrollH,
  playType,
  minTiem,
  toThousands,
  hidden,
  dateFormat,
  ganmeId,
  maxTiem,
  objectOrder,
  orderState,
  addTime,
  isJson,
  flition,
  replace,
};
