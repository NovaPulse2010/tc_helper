/**
 * 主题颜色设置插件
 * 根据环境变量设置 CSS 主题色
 */
export default defineNuxtPlugin((nuxtApp) => {
  const NUXT_COLOR = nuxtApp.$config.public.NUXT_COLOR;
  if (NUXT_COLOR) {
    document.documentElement.style.setProperty('--primary-color', NUXT_COLOR);
  }
});
