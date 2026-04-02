// plugins/im-client.ts
import { defineNuxtPlugin } from '#app'

// 声明全局类型
declare global {
  interface Window {
    __IM_INJECTED__?: boolean;
  }
}

export default defineNuxtPlugin(() => {
  // 保证在浏览器环境才初始化
  if (typeof window === 'undefined' || window.__IM_INJECTED__) {
    return;
  }
  
  // 标记已注入，避免重复执行
  window.__IM_INJECTED__ = true;
  
  // 检查用户是否已登录
  const userInfoCookie = document.cookie.split('; ').find(row => row.startsWith('userInfo='));
  const isLoggedIn = userInfoCookie && userInfoCookie.split('=')[1];
  
  // 延迟预加载，避免阻塞首屏
  // 已登录用户延迟 2 秒，未登录用户延迟 5 秒
  const delay = isLoggedIn ? 2000 : 5000;
  
  setTimeout(() => {
    // 只预加载 imManager（它会按需加载其他依赖）
    // 不再直接预加载腾讯云 SDK，避免模块解析问题
    import('~/utils/imManager')
      .then(() => console.log('[预加载] imManager 预加载完成'))
      .catch(err => console.log('[预加载] imManager 预加载失败（不影响使用）:', err?.message));
  }, delay);
})

