import { ref, nextTick } from 'vue';

export const useMatchTabs = () => {
    const activeTab = ref(0);
    const secondaryTab = ref('jingzu');
    const tabScroll = ref<HTMLElement | null>(null);
    const tabItems = ref<any[]>([]);

    /**
     * 将选中的 Tab 滚动到可视区域中心
     */
    const scrollToActiveTab = (index: number) => {
        nextTick(() => {
            const container = tabScroll.value;
            const activeItem = tabItems.value[index];

            if (!container || !activeItem) return;

            const containerWidth = container.offsetWidth;
            const itemOffsetLeft = activeItem.offsetLeft;
            const itemWidth = activeItem.offsetWidth;

            const scrollTo = itemOffsetLeft - containerWidth / 2 + itemWidth / 2;

            container.scrollTo({
                left: scrollTo,
                behavior: 'smooth'
            });
        });
    };

    /**
     * 保存 Tab 状态到 sessionStorage
     */
    const saveTabState = () => {
        sessionStorage.setItem('matchActiveTab', activeTab.value.toString());
        sessionStorage.setItem('matchSecondaryTab', secondaryTab.value);
    };

    /**
     * 从 sessionStorage 恢复 Tab 状态
     */
    const restoreTabState = () => {
        const isFromDetail = sessionStorage.getItem('isFromMatchToDetail') === 'true';

        if (isFromDetail) {
            const savedActiveTab = sessionStorage.getItem('matchActiveTab');
            const savedSecondaryTab = sessionStorage.getItem('matchSecondaryTab');

            if (savedActiveTab !== null) {
                activeTab.value = parseInt(savedActiveTab);
            }
            if (savedSecondaryTab) {
                secondaryTab.value = savedSecondaryTab;
            }
            return true;
        } else {
            // 清除可能存在的失效状态
            sessionStorage.removeItem('matchActiveTab');
            sessionStorage.removeItem('matchSecondaryTab');
            activeTab.value = 0;
            secondaryTab.value = 'jingzu';
            return false;
        }
    };

    /**
     * 清除返回标记
     */
    const clearDetailFlag = () => {
        sessionStorage.removeItem('isFromMatchToDetail');
    };

    return {
        activeTab,
        secondaryTab,
        tabScroll,
        tabItems,
        scrollToActiveTab,
        saveTabState,
        restoreTabState,
        clearDetailFlag
    };
};
