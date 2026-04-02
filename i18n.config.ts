import en_US from "./locales/en.json";
import pt from "./locales/pt.json";
import vi from "./locales/vi.json";
import zh_CN from "./locales/zh.json";
import jp from "./locales/jp.json";
import zh_tw from "./locales/zh_tw.json";

export default defineI18nConfig(() => {
  // 获取运行时配置
  const config = useRuntimeConfig();
  const configChannel = config.public.NUXT_CHANNEL;

  // 浏览器语言映射
  const LANGUAGE_MAP: { [key: string]: string } = {
    zh: "zh_CN",
    "zh-cn": "zh_CN",
    "zh-CN": "zh_CN",
    "zh-TW": "zh_tw",
    "zh-tw": "zh_tw",
    "zh-HK": "zh_tw",
    "zh-MO": "zh_tw",
    en: "en_US",
    ja: "jp",
    pt: "pt",
    vi: "vi",
    ko: "en_US",
    // 其他语言...
  };

  // 获取浏览器语言的函数
  const getBrowserLang = (): string => {
    if (typeof window !== "undefined" && window.navigator) {
      const browserLangs = window.navigator.languages || [
        window.navigator.language || (window.navigator as any).userLanguage,
      ];

      for (let lang of browserLangs) {
        lang = lang.toLowerCase();
        return LANGUAGE_MAP[lang];
      }
    }
    if (configChannel == "ty121" || configChannel == "ty122") {
      return "zh_tw";
    } else if (
      configChannel == "jtj" ||
      configChannel == "jz0901" ||
      configChannel == "dev" ||
      configChannel == "test"
    ) {
      return "zh_CN";
    } else {
      return "en_US";
    }

    // return 'en_US'; // 默认返回英语
  };

  // 使用 useCookie 获取 cookie
  const cookieLang = useCookie("lang").value;

  // 默认语言
  let locale = "en_US"; // 默认语言为英语

  // 检查 cookie 中的语言设置
  if (!cookieLang) {
    locale = getBrowserLang();
    useCookie("lang").value = locale; // 设置 cookie
  }

  return {
    legacy: false, // 是否兼容之前
    messages: {
      en_US,
      pt,
      vi,
      zh_CN,
      jp,
      zh_tw,
    },
    locale, // 设置初始语言
  };
});
