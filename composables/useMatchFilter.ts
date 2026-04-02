/**
 * 比赛筛选器管理 Composable
 * 
 * 功能：
 * - 管理筛选器状态（日期、期数、月份）
 * - 统一高度计算逻辑
 * - 提供筛选变更回调
 */

import { ref, computed } from 'vue';

export const useMatchFilter = () => {
    // ========== 筛选器状态 ==========

    /** 选中的日期（时间戳） */
    const selectedDate = ref<number | null>(null);

    /** 选中的期数 */
    const selectedIssue = ref<string>('');

    /** 当前月份偏移量（0/1/2） */
    const currentMonthOffset = ref(0);

    // ========== 高度常量定义 ==========

    const HEIGHTS = {
        MAIN_TAB: 0.43,        // 主Tab栏高度
        SECONDARY_TAB: 0.44,   // 二级Tab栏高度
        FILTER: 0.41,          // 筛选器高度
        MAIN_TAB_ALT: 0.4,     // 无二级Tab时的主Tab高度
    };

    // ========== 计算属性 ==========

    /**
     * 当前筛选类型
     */
    const filterType = computed(() => {
        if (selectedDate.value) return 'date';
        if (selectedIssue.value) return 'issue';
        if (currentMonthOffset.value !== 0) return 'month';
        return 'none';
    });

    // ========== 高度计算函数 ==========

    /**
     * 计算筛选器的 offset-top（吸顶位置）
     * @param level 层级：2=无二级Tab, 3=有二级Tab
     * @param hasSecondaryTab 是否有二级Tab（可选，用于level=2时判断）
     */
    const getHeaderHeight = (level: number, hasSecondaryTab: boolean = false): number => {
        if (level === 3) {
            // Level 3: 全部联赛 - 主Tab + 二级Tab
            return HEIGHTS.MAIN_TAB + HEIGHTS.SECONDARY_TAB; // 0.87rem
        } else if (level === 2) {
            // Level 2: 其他联赛 - 仅主Tab
            return hasSecondaryTab ? HEIGHTS.MAIN_TAB : HEIGHTS.MAIN_TAB_ALT;
        }
        return 0;
    };

    /**
     * 计算内容区域的 padding-top（避免被筛选器遮挡）
     * @param hasSecondaryTab 是否有二级Tab
     */
    const getContentPaddingTop = (hasSecondaryTab: boolean = false): number => {
        return hasSecondaryTab ? 0.3 : HEIGHTS.FILTER;
    };

    /**
     * 计算完整的header高度（包含所有固定元素）
     * @param hasSecondaryTab 是否有二级Tab
     * @param includeFilter 是否包含筛选器
     */
    const getTotalHeaderHeight = (
        hasSecondaryTab: boolean = false,
        includeFilter: boolean = true
    ): number => {
        let total = HEIGHTS.MAIN_TAB;

        if (hasSecondaryTab) {
            total += HEIGHTS.SECONDARY_TAB;
        }

        if (includeFilter) {
            total += HEIGHTS.FILTER;
        }

        return total;
    };

    // ========== 筛选更新函数 ==========

    /**
     * 更新日期筛选
     * @param timestamp 日期时间戳
     * @param callback 数据重新加载回调
     */
    const updateDateFilter = (timestamp: number, callback?: () => void) => {
        selectedDate.value = timestamp;
        // 清空其他筛选
        selectedIssue.value = '';
        currentMonthOffset.value = 0;

        if (callback) callback();
    };

    /**
     * 更新期数筛选
     * @param issue 期数
     * @param callback 数据重新加载回调
     */
    const updateIssueFilter = (issue: string, callback?: () => void) => {
        selectedIssue.value = issue;
        // 清空其他筛选
        selectedDate.value = null;
        currentMonthOffset.value = 0;

        if (callback) callback();
    };

    /**
     * 更新月份筛选
     * @param monthOffset 月份偏移量（0/1/2）
     * @param callback 数据重新加载回调
     */
    const updateMonthFilter = (monthOffset: number, callback?: () => void) => {
        currentMonthOffset.value = monthOffset;
        // 清空其他筛选
        selectedDate.value = null;
        selectedIssue.value = '';

        if (callback) callback();
    };

    /**
     * 重置所有筛选
     */
    const resetFilters = () => {
        selectedDate.value = null;
        selectedIssue.value = '';
        currentMonthOffset.value = 0;
    };

    /**
     * 获取当前筛选参数（用于API请求）
     */
    const getFilterParams = () => {
        return {
            date: selectedDate.value,
            issue: selectedIssue.value,
            monthOffset: currentMonthOffset.value,
        };
    };

    // ========== 工具函数 ==========

    /**
     * 检查是否有激活的筛选
     */
    const hasActiveFilter = computed(() => {
        return !!(selectedDate.value || selectedIssue.value || currentMonthOffset.value);
    });

    return {
        // 状态
        selectedDate,
        selectedIssue,
        currentMonthOffset,
        filterType,
        hasActiveFilter,

        // 高度计算
        getHeaderHeight,
        getContentPaddingTop,
        getTotalHeaderHeight,
        HEIGHTS,

        // 筛选更新
        updateDateFilter,
        updateIssueFilter,
        updateMonthFilter,
        resetFilters,
        getFilterParams,
    };
};
