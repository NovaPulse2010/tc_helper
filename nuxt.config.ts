// https://nuxt.com/docs/api/configuration/nuxt-config
const rem = `(function (designWidth, maxWidth) {
  var doc = document,
    win = window,
    docEl = doc.documentElement,
    remStyle = document.createElement("style"),
    tid;

  function refreshRem() {
    var width = docEl.getBoundingClientRect().width;
    maxWidth = maxWidth || 540;
    width > maxWidth && (width = maxWidth);
    var rem = (width * 100) / (designWidth / 2);
    remStyle.innerHTML = "html{font-size:" + rem + "px;}";
  }

  if (docEl.firstElementChild) {
    docEl.firstElementChild.appendChild(remStyle);
  } else {
    var wrap = doc.createElement("div");
    wrap.appendChild(remStyle);
    doc.write(wrap.innerHTML);
    wrap = null;
  }
  //要等 wiewport 设置好后才能执行 refreshRem，不然 refreshRem 会执行2次；
  refreshRem();

  win.addEventListener(
    "resize",
    function () {
      clearTimeout(tid); //防止执行两次
      tid = setTimeout(refreshRem, 300);
    },
    false
  );

  win.addEventListener(
    "pageshow",
    function (e) {
      if (e.persisted) {
        // 浏览器后退的时候重新计算
        clearTimeout(tid);
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );

  if (doc.readyState === "complete") {
    doc.body.style.fontSize = "16px";
  } else {
    doc.addEventListener(
      "DOMContentLoaded",
      function (e) {
        doc.body.style.fontSize = "16px";
      },
      false
    );
  }
})(750, 750);`;

const vconsole = `(function () {
  var src = 'https://images.shengtuanyouxuan.com/static/vconsole.min.js';
  if (!/debug=true/.test(window.location)) return;
  document.write('<scr' + 'ipt src="' + src + '"></scr' + 'ipt>');
  document.write('<scr' + 'ipt>new window.VConsole();</scr' + 'ipt>');
})()`;
const MODE = process.env.NUXT_MODE || "pro";
const CHANNEL = process.env.NUXT_CHANNEL || "xiongmao";

export default defineNuxtConfig({
  ssr: false,
  // 直接在 nuxt.config.ts 中配置 PostCSS，不再使用单独的配置文件(nuxt不支持外部引入)
  postcss: {
    plugins: {
      'tailwindcss/nesting': {},
      'tailwindcss': {},
      'postcss-px-to-viewport-8-plugin': {
        unitToConvert: 'px',
        viewportWidth: 750, // 设计稿宽度
        viewportUnit: 'vw',
        fontViewportUnit: 'vw',
        propList: ['*'],
        selectorBlackList: ['.rem'], // 保留 rem 的样式
        minPixelValue: 1,
        mediaQuery: true,
        replace: true,
        exclude: [/node_modules/]
      }
    }
  },
  runtimeConfig: {
    public: {
      NUXT_JAVA: process.env.NUXT_JAVA,
      NUXT_DEBUG: process.env.NUXT_DEBUG === "true",
      // 新增 隔离处
      NUXT_MODE: process.env.NUXT_MODE || "dev",
      NUXT_JAVA_WS: process.env.NUXT_JAVA_WS,
      NUXT_JAVA_Chat: process.env.NUXT_JAVA_Chat,
      NUXT_TITLE: process.env.NUXT_TITLE,
      NUXT_plyUrl: process.env.NUXT_plyUrl,
      NUXT_LANG: process.env.NUXT_LANG,
      NUXT_CHANNEL: process.env.NUXT_CHANNEL,
      NUXT_COLOR: process.env.NUXT_COLOR,
      NUXT_SDKURL: process.env.NUXT_SDKURL,
      NUXT_LINK: process.env.NUXT_LINK,
      NUXT_MLINK: process.env.NUXT_MLINK,
      NUXT_SDKAppID: process.env.NUXT_SDKAppID,
      NUXT_SITEKEY: process.env.NUXT_SITEKEY,
      salesmartly: {
        scriptUrl: process.env.SALESMARTLY_SCRIPT_URL || '',
      },
    },
  },
  app: {
    head: {
      title: `${process.env.NUXT_TITLE}`,
      meta: [
        {
          name: "description",
          content: `${process.env.NUXT_TITLE}。`,
        },
        {
          name: "keywords",
          content: `${process.env.NUXT_TITLE}。`,
        },
        {
          name: "viewport",
          content:
            "width=device-width,initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,user-scalable=no,viewport-fit=cover",
        },
        {
          name: "format-detection",
          content: "telephone=no，email=no",
        },
        {
          name: "screen-orientation",
          content: "portrait",
        },
        {
          name: "apple-mobile-web-app-capable",
          content: "yes",
        },
        {
          name: "apple-mobile-web-app-status-bar-style",
          content: "black",
        },
        {
          name: "full-screen",
          content: "yes",
        },
        {
          name: "x5-fullscreen",
          content: "true",
        },
      ],
      link: [
        {
          rel: "icon",
          type: "image/x-icon",
          href: "/favicon.ico",
        },
        { rel: "canonical", href: process.env.NUXT_LINK },
        {
          rel: "alternate",
          media: "screen and (min-width: 992px)",
          href: `${process.env.NUXT_LINK}`, // PC版链接
        },
      ],
      script: [
        { innerHTML: rem },
        { innerHTML: vconsole },
        // 首屏 loading - 在 Vue 加载前显示
        {
          innerHTML: `
            (function() {
              var style = document.createElement('style');
              style.innerHTML = '#app-loading{position:fixed;top:0;left:0;right:0;bottom:0;background:#fff;display:flex;align-items:center;justify-content:center;z-index:99999}.app-spinner{width:40px;height:40px;border:3px solid #f3f3f3;border-top:3px solid #DC3223;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}';
              document.head.appendChild(style);
              document.write('<div id="app-loading"><div class="app-spinner"></div></div>');
            })();
          `,
        },

      ],
    },
  },
  sitemap: {
    xsl: false,
    dynamicUrlsApiEndpoint: "/api/_sitemap",
    cacheTime: 1000 * 60 * 60 * 24,
    defaults: {
      changefreq: "daily",
      priority: 0.8,
      lastmod: new Date().toISOString(),
    },
  },
  modules: [
    "@vant/nuxt",
    "dayjs-nuxt",
    "@nuxtjs/sitemap",
    "@nuxtjs/i18n",
    "@nuxtjs/tailwindcss",
  ],
  i18n: {
    locales: ["en_US", "pt", "vi", "zh_CN", "jp", "zh_tw"], //配置语种
    // defaultLocale: process.env.NUXT_LANG, // 默认语种为中文
    defaultLocale: "zh_CN",
    strategy: "no_prefix",
    detectBrowserLanguage: {
      enabled: false, // 禁用浏览器语言检测
      useCookie: true,
      cookieKey: "lang",
      redirectOn: "root",
    },
    vueI18n: "./i18n.config.ts",
  },
  css: ["~/assets/css/common.less", "~/assets/css/common_new.less", "~/assets/css/variables.less"],
  // 开启 Source Map：让报错行关联源码
  // 开启 Source Map：让报错行关联源码
  vite: {
    // 开发环境也关闭 sourcemap 警告
    server: {
      sourcemapIgnoreList: () => true,
    },
    // 添加删除 console.log 的配置
    esbuild: {
      drop:
        process.env.NUXT_DROP_CONSOLE === "true" ? ["console", "debugger"] : [],
    },
    // 配置 Sass 静默废弃警告（来自第三方库 ai-desk-customer-vue）
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler', // 使用现代编译器 API
          silenceDeprecations: ['legacy-js-api', 'color-functions', 'global-builtin', 'import'],
        },
        // 配置 Less 自动导入 variables.less（包含所有 Mixin 定义）
        less: {
          // 使用相对路径，避免循环导入
          additionalData: `@import "./assets/css/variables.less";`
        },
      },
    },
    // 优化依赖处理
    optimizeDeps: {
      // 预编译大型依赖，加速开发时的 HMR
      include: [
        'vant',
        'vant/es',
        'dayjs',
        // 预编译腾讯云 SDK，解决 CommonJS 兼容问题
        // 注意：这里只做预编译，不配置 external，否则浏览器会收到裸模块引用并报错
        // '@tencentcloud/chat',
        // '@tencentcloud/tui-core',
        // '@tencentcloud/chat-uikit-engine',
        // '@tencentcloud/tui-emoji-plugin',
        // '@tencentcloud/universal-api',
      ],
      // 强制预编译，解决 CommonJS 默认导出问题
      esbuildOptions: {
        define: {
          global: 'globalThis',
        },
      },
    },
    ssr: {
      noExternal: [
        '@tencentcloud/chat-uikit-vue3',
        '@tencentcloud/tui-core',
        '@tencentcloud/chat-uikit-engine',
        '@tencentcloud/universal-api',
        '@tencentcloud/tui-emoji-plugin',
      ],
    },
    // 合并 build 配置，避免重复定义
    build: {
      sourcemap: process.env.NUXT_SOURCEMAP === "true",
      // 移除 manualChunks 配置，避免循环依赖导致的 "Cannot access before initialization" 错误
      // Vite/Rollup 的默认分割策略在 Nuxt 3 SSR 模式下更可靠
      rollupOptions: {
        // ⚠️ 重要：不要在这里添加腾讯云依赖的 external 配置！
        // external 会导致这些包不被打包进 bundle，浏览器端会出现：
        // TypeError: Failed to resolve module specifier "@tencentcloud/tui-core"
        // 浏览器无法解析裸模块标识符（必须以 /、./、../ 开头）
        output: {
          // 让 Vite 自动处理代码分割
        },
      },
    },
  },
  // 允许服务器通过IP访问
  devServer: {
    host: "0.0.0.0", // 等同于0.0.0.0
    port: 3000,
    strictPort: false, // 如果端口被占用，自动使用其他端口
  },
  nitro: {
    host: "0.0.0.0", // 添加此行，允许通过IP访问
    port: 3000, // 保持现有端口配置
    //envPrefix: 'NUXT_',
    routeRules: {
      "/java/**": {
        proxy: `${process.env.NUXT_JAVA}/**`,
      },
      "/go/**": {
        proxy: "https://b.antdata.cc/**",
      },
    },
  },
  compatibilityDate: "2025-09-26",
});

