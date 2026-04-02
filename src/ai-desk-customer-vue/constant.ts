// https://cloud.tencent.com/document/product/269/96058
export const CUSTOM_MESSAGE_SRC = {
  OFFICIAL_ACCOUNT: '1',
  MINI_APP: '2',
  MINI_APP_SERVICE_ACCOUNT: '3',
  BACKEND_INTERNAL: '4',
  WEB: '5',
  SESSION_MESSAGE_SLICE: '6',
  MINI_APP_AUTO: '7',
  INTERNAL: '8',
  MENU: '9',
  MENU_SELECTED: '10',
  CLIENT_STATE: '11',
  TYPING_STATE: '12',
  ROBOT: '13',
  BRANCH: '15',
  BRANCH_NUMBER: 15,
  MEMBER: '17',
  NO_SEAT_ONLINE: '18',
  END: '19',
  TIMEOUT: '20',
  FROM_INPUT: '21',
  PRODUCT_CARD: '22',
  SATISFACTION_CON: '23',
  USER_SATISFACTION: '24',
  BOT_STATUS: '25',
  SEAT_STATUS: '26',
  USER_END_CONVERSATION: '27',
  ORDER:'28',
  ROBOT_MSG: '29',
  RICH_TEXT: '30',
  STREAM_TEXT: '31',
  MULTI_BRANCH: '32',
  MULTI_FORM: '33',
  TRANSFER_TO_TASK_FLOW: '34',
  THINKING: '35',
  CONCURRENCY_LIMIT: '36',
  TIMEOUT_WARNING: '37',
  TRANSFER_TO_HUMAN: '39',
  GET_FEEDBACK_MENU: '42',
  SEND_FEEDBACK: '43',
};

// im message extra type
export const IM_MESSAGE_EXTRA_TYPE = {
  INFO: 'INFO',
  ROBERT_REPLAY_PLACEHOLDER: 'ROBOT_REPLAY_PLACEHOLDER',
};

// rating template type
export const RATING_TEMPLATE_TYPE = {
  STAR: 1,
  NUMBER: 2,
};

// rating state
export const RATING_STATE = {
  NONE: 1,
  IN_PROGRESS: 2,
  DONE: 3,
};

// rating send rule
export const RATING_SEND_RULE = {
  ALLOW_AUTO_SEND: 1,
  ALLOW_SERVICE_SEND: 2,
  ALLOW_CLIENT_SEND: 4,
};

// send rating error code
export const SEND_RATING_ERROR_CODE = {
  SESSION_EXPIRED_OR_NOT_START: 10150,
  ACCESS_DATA_ERROR: 10151,
  DUPLICATE_SUBMIT: 10152,
  INTERNAL_ERROR: 10153,
  NO_STAFF: 10154,
};
// clent state
export const CLIENT_STATE = {
  ONLINE: '1',
  OFFLINE: '2',
};

// IM message type
export const IM_TYPE = {
  WEB: 'web',
  H5: 'h5',
};

// IM message status
export const IM_STATUS = {
  SUCCESS: 'success',
  FAIL: 'fail',
  UN_SEND: 'unSend',
  READ: 'read',
};

// robot command
export const ROBOT_COMMAND = {
  UPDATE_BUBBLE: 'updateBubble',
  UPDATE_SEARCH_TIPS: 'updateSearchTips',
  SHOW_DIALOG: 'showDialog',
  FEEDBACK: 'feedback',
  SELECT_RECOMMEND: 'selectRecommend',
  SELECT_SEARCH_TIP: 'selectSearchTips',
  UPDATE_BOT_STATUS: 'updateBotStatus',
};

// robot message type
export const ROBOT_MESSAGE_TYPE = {
  SIMPLE_TEXT: 'simpleText',
  RICH_TEXT: 'richText',
  MULTI_LINE_TEXT: 'multiLineText',
  CANDIDATE_ANSWER: 'candidateAnswer',
  QUESTION_LIST: 'questionList',
};

// robot status
export const ROBOT_STATUS = {
  IN: 'inBot',
  LEAVE: 'leaveBot',
};

// message type
export const TYPES = {
  MSG_CUSTOM: 'TIMCustomElem',
  MSG_GROUP_TIP:'TIMGroupTipElem'
};

export const EMOJI_TYPE = {
  BASIC: 'basic',
  BIG: 'big',
  CUSTOM: 'CUSTOM',
};

export const WHITE_LIST = [
  CUSTOM_MESSAGE_SRC.MENU,
  CUSTOM_MESSAGE_SRC.BRANCH,
  CUSTOM_MESSAGE_SRC.BRANCH_NUMBER,
  CUSTOM_MESSAGE_SRC.FROM_INPUT,
  CUSTOM_MESSAGE_SRC.PRODUCT_CARD,
  CUSTOM_MESSAGE_SRC.ROBOT_MSG,
  CUSTOM_MESSAGE_SRC.RICH_TEXT,
  CUSTOM_MESSAGE_SRC.STREAM_TEXT,
  CUSTOM_MESSAGE_SRC.MULTI_BRANCH,
  CUSTOM_MESSAGE_SRC.MULTI_FORM,
  CUSTOM_MESSAGE_SRC.CONCURRENCY_LIMIT,
  CUSTOM_MESSAGE_SRC.ORDER,
  CUSTOM_MESSAGE_SRC.TIMEOUT_WARNING,
  CUSTOM_MESSAGE_SRC.TRANSFER_TO_TASK_FLOW,
  CUSTOM_MESSAGE_SRC.TRANSFER_TO_HUMAN,
];

export const TOOLBAR_BUTTON_TYPE = {
  HUMAN_SERVICE: 'humanService',
  SERVICE_RATING: 'serviceRating',
  END_HUMAN_SERVICE: 'endHumanService',
};
export const INPUT_TOOLBAR_TYPE = {
  EMOJI: 'emoji',
  IMAGE: 'image',
  FILE: 'file',
  VIDEO: 'video',
  RATING: 'rating',
  AUDIO: 'audio',
};

export const USER_DEFAULT_AVATAR = 'https://web.sdk.qcloud.com/im/desk/assets/user_default_avatar.png';

export enum ReadState {
  Read,
  Unread,
  AllRead,
  NotShow,
  PartiallyRead,
};


export const SUPPORTED_LANGUAGES = {
  en: {name: 'English', codeForShow: 'En'},
  fil: {name: 'Filipino', codeForShow: 'Fil'},
  id: {name: 'Bahasa Indonesia', codeForShow: 'Id'}, 
  ja: {name: '日本語', codeForShow: 'Ja'},
  ms: {name: 'Bahasa Melayu', codeForShow: 'Ms'},
  th: {name: 'ภาษาไทย', codeForShow: 'Th'},
  vi: {name: 'Tiếng Việt', codeForShow: 'Vi'},
  zh: {name: '中文简体', codeForShow: 'Zh'},
  zh_tw: {name: '中文繁體', codeForShow: 'Zh-TW'},
  ru: {name:'Русский', codeForShow: 'Ru'}
}