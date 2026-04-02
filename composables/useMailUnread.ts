import useRequest from '~/composables/useRequest';
import { ref, readonly } from 'vue';

const unreadCount = ref<number>(0);
const loading = ref<boolean>(false);
const fetched = ref<boolean>(false);

export const useMailUnread = () => {
  const fetchUnreadCount = async (force: boolean = false) => {
    if (fetched.value && !force) return;
    if (loading.value) return;

    loading.value = true;
    try {
      const { result, status } = await useRequest.get('/java/api/internalemail/user/count');
      if (status === 'success' && result) {
        unreadCount.value = result.unreadCount || 0;
        fetched.value = true;
      }
    } catch (e) {
      console.error('fetchUnreadCount error', e);
    } finally {
      loading.value = false;
    }
  };

  const resetMailUnread = () => {
    unreadCount.value = 0;
    fetched.value = false;
  };

  return {
    unreadCount,
    loading: readonly(loading),
    fetchUnreadCount,
    resetMailUnread,
  };
};
