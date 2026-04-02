import { ref, onMounted } from 'vue';
import { useNuxtApp } from '#app';



/* 使用 nuxtApp.isClient 和 onMounted 
    确保仅在客户端执行检测 
*/
export const useCheckAndroid = () => {
  const nuxtApp = useNuxtApp();
  const isAndroid = ref(false);

  const checkAndroidDevice = () => {
    if (typeof navigator !== 'undefined') {
      isAndroid.value = navigator.userAgent.toLowerCase().includes('android');
    }
  };

  // Check on client mount to ensure navigator is available
  onMounted(() => {
    checkAndroidDevice();
  });

  // Check immediately if already on client (for hydration)
  if (nuxtApp.isClient) {
    checkAndroidDevice();
  }

  return isAndroid;
};