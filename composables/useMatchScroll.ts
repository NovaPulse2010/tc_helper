/**
 * 比赛滚动管理 Composable
 * 
 * 功能：
 * - 自动滚动到进行中/未开始的比赛
 * - 滚动到指定比赛
 * - 管理滚动状态
 * - 处理日期标题吸顶逻辑
 */

import { ref } from 'vue';
import { useRouter } from 'vue-router';

export const useMatchScroll = () => {
    const router = useRouter();

    /** 标记是否已完成首次自动滚动 */
    const hasAutoScrolled = ref(false);

    /** 当前吸顶显示的日期 */
    const currentStickyDate = ref('');

    /**
     * 自动滚动到第一场未开始或进行中的比赛
     * @param matchList 比赛列表（按日期分组）
     */
    const scrollToLiveOrUpcoming = (matchList: any[]) => {
        try {
            // 遍历所有日期分组，找到第一场status为1或2的比赛
            for (const dateGroup of matchList) {
                if (!dateGroup.data || dateGroup.data.length === 0) continue;

                // 优先找进行中的比赛(status=2)，其次是未开始的(status=1)
                let targetMatch = dateGroup.data.find((m: any) => m.status === 2);
                if (!targetMatch) {
                    targetMatch = dateGroup.data.find((m: any) => m.status === 1);
                }

                if (targetMatch) {
                    // 找到目标比赛，滚动到该位置
                    scrollToMatch(targetMatch.matchId);
                    break; // 找到后立即退出循环
                }
            }
        } catch (error) {
            console.error('自动滚动失败:', error);
        }
    };

    /**
     * 滚动到指定比赛
     * @param matchId 比赛ID
     * @param behavior 滚动行为 ('auto' | 'smooth')
     * @param delay 延迟时间（ms）
     */
    const scrollToMatch = (
        matchId: string,
        behavior: ScrollBehavior = 'auto',
        delay: number = 100
    ) => {
        const element = document.getElementById(`match-${matchId}`);
        if (element) {
            setTimeout(() => {
                element.scrollIntoView({
                    behavior,      // 滚动行为
                    block: 'start' // 定位到顶部
                });
            }, delay);
        }
    };

    /**
     * 滚动到日期标题
     * @param index 日期分组的索引
     * @param behavior 滚动行为
     */
    const scrollToDate = (
        index: number,
        behavior: ScrollBehavior = 'smooth'
    ) => {
        const element = document.getElementById(`date-header-${index}`);
        if (element) {
            element.scrollIntoView({
                behavior,
                block: 'start'
            });
        }
    };

    /**
     * 滚动到页面顶部
     * @param behavior 滚动行为
     */
    const scrollToTop = (behavior: ScrollBehavior = 'smooth') => {
        window.scrollTo({
            top: 0,
            behavior
        });
    };

    /**
     * 处理滚动事件，计算当前应该显示的日期
     * @param matchList 比赛列表
     * @param dayjs dayjs实例
     */
    const handleDateScroll = (matchList: any[], dayjs: any) => {
        if (!matchList || matchList.length === 0) {
            currentStickyDate.value = '';
            return;
        }

        // 固定吸顶区域高度：主Tab(0.44) + 二级Tab(0.44) = 0.88rem
        const stickyRem = 0.88;
        const fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const stickyHeight = fontSize * stickyRem;

        // 1. 特殊处理第一个日期：如果第一个日期标题还没滚到“吸顶线”，则不显示固定标题
        const firstHeader = document.getElementById('date-header-0');
        if (firstHeader) {
            const firstRect = firstHeader.getBoundingClientRect();
            if (firstRect.top >= stickyHeight - 5) {
                currentStickyDate.value = '';
                return;
            }
        }

        // 2. 遍历所有日期标题，从后往前找
        for (let i = matchList.length - 1; i >= 0; i--) {
            const dateHeader = document.getElementById(`date-header-${i}`);
            if (dateHeader) {
                const rect = dateHeader.getBoundingClientRect();
                if (rect.top <= stickyHeight + 5) {
                    const item = matchList[i];
                    if (item && item.date && dayjs) {
                        currentStickyDate.value = dayjs.unix(item.date).format('YYYY/MM/DD');
                    }
                    return;
                }
            }
        }
    };

    /**
     * 重置自动滚动标记
     */
    const resetScrollState = () => {
        hasAutoScrolled.value = false;
    };

    /**
     * 跳转到比赛详情页
     * @param match 比赛信息
     */
    const jumpToDetail = (match: {
        matchId: string;
        gameId: number;
        isLive?: boolean;
    }) => {
        // 设置标记，表示是从match页面跳转到详情页
        sessionStorage.setItem('isFromMatchToDetail', 'true');

        router.push(
            `/detail/${match.matchId}?game_id=${match.gameId}&liveType=${match.isLive ? 1 : ""}`
        );
    };

    /**
     * 条件自动滚动（只在首次加载且有数据时执行）
     * @param matchList 比赛列表
     */
    const autoScrollIfNeeded = (matchList: any[]) => {
        if (!hasAutoScrolled.value && matchList.length > 0) {
            scrollToLiveOrUpcoming(matchList);
            hasAutoScrolled.value = true;
        }
    };

    return {
        // 状态
        hasAutoScrolled,
        currentStickyDate,

        // 滚动方法
        scrollToLiveOrUpcoming,
        scrollToMatch,
        scrollToDate,
        scrollToTop,
        handleDateScroll,
        autoScrollIfNeeded,

        // 导航方法
        jumpToDetail,

        // 状态管理
        resetScrollState,
    };
};
