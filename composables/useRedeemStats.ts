
import useRequest from '~/composables/useRequest';
import { ref, readonly } from 'vue';

const redeemCount = ref<number>(0);
const loading = ref<boolean>(false);
const fetched = ref<boolean>(false);

export const useRedeemStats = () => {

    const fetchRedeemCount = async (force: boolean = false) => {
        // 如果已经获取过且未强制刷新，直接返回
        if (fetched.value && !force) return;

        // 如果正在加载中，也跳过
        if (loading.value) return;

        loading.value = true;
        try {
            // 明确调用后台 winstatistics 接口
            const { result, status } = await useRequest.get("/java/api/plan-order/auth/winstatistics");
            console.log("redeem stats result:", result, status);
            if (status === 'success' && result) {
                redeemCount.value = result.count || 0;
                fetched.value = true;
            }
        } catch (e) {
            console.error("fetchRedeemCount error", e);
        } finally {
            loading.value = false;
        }
    }

    const resetRedeemStats = () => {
        redeemCount.value = 0;
        fetched.value = false;
    };

    return {
        redeemCount: redeemCount,
        loading: readonly(loading),
        fetchRedeemCount,
        resetRedeemStats
    };
}
