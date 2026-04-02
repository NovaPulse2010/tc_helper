/**
 * 比赛关注管理 Composable
 * 
 * 功能：
 * - 关注比赛
 * - 取消关注比赛
 * - 检查关注状态
 */

import { ref } from 'vue';
import { showToast } from 'vant';
import { useRouter } from 'vue-router';

export const useMatchFollow = () => {
    const router = useRouter();
    const token = useCookie('token');

    // 关注状态缓存 (matchId -> isFollowed)
    const followStatus = ref<Record<string, boolean>>({});

    /**
     * 关注/取消关注比赛
     * @param match 比赛信息
     * @param currentStatus 当前关注状态
     * @returns 新的关注状态
     */
    const toggleFollow = async (
        match: {
            gameId: number;
            matchId: string;
            isAttention?: boolean;
        },
        currentStatus?: boolean
    ): Promise<boolean | null> => {
        // 检查登录状态
        if (!token.value) {
            showToast('请先登录, 再进行操作');
            router.push('/login');
            return null;
        }

        // 确定当前状态
        const isCurrentlyFollowed = currentStatus ?? match.isAttention ?? followStatus.value[match.matchId] ?? false;
        const newStatus = !isCurrentlyFollowed;

        try {
            const { status } = await useRequest.post('/java/match/attention', {
                gameId: match.gameId,
                matchId: match.matchId,
                attention: newStatus,
            });

            if (status === 'success') {
                // 更新缓存
                followStatus.value[match.matchId] = newStatus;

                // 显示提示
                showToast(newStatus ? '关注成功' : '取消关注成功');

                return newStatus;
            }

            return null;
        } catch (error) {
            console.error('关注操作失败:', error);
            showToast('操作失败，请重试');
            return null;
        }
    };

    /**
     * 批量更新关注状态（用于列表更新）
     * @param matchId 比赛ID
     * @param isFollowed 是否关注
     */
    const updateFollowStatus = (matchId: string, isFollowed: boolean) => {
        followStatus.value[matchId] = isFollowed;
    };

    /**
     * 检查是否关注
     * @param matchId 比赛ID
     */
    const isFollowed = (matchId: string): boolean => {
        return followStatus.value[matchId] ?? false;
    };

    /**
     * 批量设置关注状态（用于初始化）
     * @param matches 比赛列表
     */
    const initFollowStatus = (matches: Array<{ matchId: string; isAttention?: boolean }>) => {
        matches.forEach(match => {
            if (match.isAttention !== undefined) {
                followStatus.value[match.matchId] = match.isAttention;
            }
        });
    };

    /**
     * 清空缓存
     */
    const clearCache = () => {
        followStatus.value = {};
    };

    return {
        // 状态
        followStatus,

        // 方法
        toggleFollow,
        updateFollowStatus,
        isFollowed,
        initFollowStatus,
        clearCache,
    };
};
