// plugins/devtools-check.js
import { defineNuxtPlugin } from '#app';

export default defineNuxtPlugin((nuxtApp) => {
  (() => {
    function block() {
      // if (window.outerHeight - window.innerHeight > 200 || window.outerWidth - window.innerWidth > 200) {
      //   document.body.innerHTML = "检测到非法调试,请关闭后刷新重试!";
      // }
      setInterval(() => {
        (function () {
          return false;
        }['constructor']('debugger')['call']());
      }, 50);
    }

    try {
      // if(process.env.CHANNEL != "xiongmao" && process.env.MODE != "dev"){
      // block();
      // }
    } catch (err) {
      console.error(err);
    }
  })();
});
