// Footer 菜单数据全局状态管理
// 使用 Nuxt 的 useState 实现全局单例模式

export const useFooterMenu = () => {
    const attributionStr = process.client ? localStorage.getItem('attributionParams') : null;
    const channelId = attributionStr ? JSON.parse(attributionStr).channelID : '8888';
    // 全局状态：菜单列表
    const menuList = useState<any[]>('footer-menu-list', () => []);

    // 全局状态：是否已加载
    const isLoaded = useState<boolean>('footer-menu-loaded', () => false);

    // 全局状态：加载中
    const isLoading = useState<boolean>('footer-menu-loading', () => false);

    const config = useRuntimeConfig();
    const lang = useCookie("lang");
    const abroadType = ref('DOMESTIC');

    /**
     * 获取默认菜单列表
     */
    const getDefaultMenuList = (type: string) => {
        const menuLists: Record<string, any[]> = {
            hongkong: [
                {
                    title: "首页",
                    url: "/",
                    icon: "https://file.jiezubifen.com/static/gaTi_gRcGfb19wIvXycu2_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/_WF1heYmllL0JKe_OLtXL_54_57.png",
                },
                {
                    title: "比赛",
                    url: "/match",
                    icon: "https://file.jiezubifen.com/static/rbjRf3exNFK2lbyHpAyE1_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/0N7GcU5nP59M-lZQcwqkT_54_57.png",
                },
                {
                    title: "直播",
                    url: "/anchor",
                    icon: "https://file.jiezubifen.com/static/3kDG9jw3vbT9JeJDoUr1k_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/nmTh-ATU6Gi010kNO8QMK_54_57.png",
                },
                {
                    title: "消息",
                    url: "/chat",
                    icon: "https://file.jiezubifen.com/static/message.png",
                    iconActive: "https://file.jiezubifen.com/static/message-active.png",
                },
                {
                    title: "我的",
                    url: "/user",
                    icon: "https://file.jiezubifen.com/static/xbtuv4maUz5vw9d0MuHEN_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/CmWyIinNh2gUBEU7b8ZhN_54_57.png",
                },
            ],
            app: [
                {
                    title: "首页",
                    url: "/",
                    icon: "https://file.jiezubifen.com/icon/UI_icon_main01_1.png",
                    iconActive: "https://file.jiezubifen.com/icon/UI_icon_main01_2.png",
                },
                {
                    title: "比赛",
                    url: "/match",
                    icon: "https://file.jiezubifen.com/icon/UI_icon_main05_1.png",
                    iconActive: "https://file.jiezubifen.com/icon/UI_icon_main05_2.png",
                },
                {
                    title: "专家",
                    url: "/expert",
                    icon: "https://file.jiezubifen.com/icon/UI_icon_main03_1.png",
                    iconActive: "https://file.jiezubifen.com/icon/UI_icon_main03_2.png",
                    iconActivebalck: "https://file.jiezubifen.com/icon/UI_icon_main03_2.png",
                },
                {
                    title: "我的",
                    url: "/user",
                    icon: "https://file.jiezubifen.com/icon/UI_icon_main04_1.png",
                    iconActive: "https://file.jiezubifen.com/icon/UI_icon_main04_2.png",
                },
            ],
            jtj: [
                {
                    title: "首页",
                    url: "/",
                    icon: "https://file.jiezubifen.com/static/gaTi_gRcGfb19wIvXycu2_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/_WF1heYmllL0JKe_OLtXL_54_57.png",
                },
                {
                    title: "比赛",
                    url: "/match",
                    icon: "https://file.jiezubifen.com/static/rbjRf3exNFK2lbyHpAyE1_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/0N7GcU5nP59M-lZQcwqkT_54_57.png",
                },
                {
                    title: "直播",
                    url: "/anchor",
                    icon: "https://file.jiezubifen.com/static/3kDG9jw3vbT9JeJDoUr1k_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/nmTh-ATU6Gi010kNO8QMK_54_57.png",
                },
                {
                    title: "客服",
                    url: "/customer",
                    icon: "https://file.jiezubifen.com/static/message.png",
                    iconActive: "https://file.jiezubifen.com/static/message-active.png",
                    isVisible: false,
                },
                {
                    title: "我的",
                    url: "/user",
                    icon: "https://file.jiezubifen.com/static/xbtuv4maUz5vw9d0MuHEN_54_57.png",
                    iconActive: "https://file.jiezubifen.com/static/CmWyIinNh2gUBEU7b8ZhN_54_57.png",
                },
            ],
        };

        return menuLists[type] || menuLists.app;
    };

    /**
     * 加载菜单数据（全局单例，只请求一次）
     */
    const loadMenu = async () => {
        if (isLoaded.value) {
            console.log('[Footer] 菜单已缓存，跳过请求');
            return;
        }

        if (isLoading.value) {
            console.log('[Footer] 菜单正在加载中，等待完成');
            // 轮询等待加载完成
            await new Promise((resolve) => {
                const interval = setInterval(() => {
                    if (isLoaded.value || !isLoading.value) {
                        clearInterval(interval);
                        resolve(true);
                    }
                }, 100);
            });
            return;
        }

        isLoading.value = true;

        try {
            console.log('[Footer] 首次加载菜单，发起请求');
            const { result, status } = await useRequest.get(
                "/java/advertise/getListByType",
                {
                    abroadType: abroadType.value,
                    type: 7,
                    sysType: 2,
                    channelId
                }
            );

            if (status === "success" && result && result.length > 0) {
                menuList.value = result.map((item: any) => {
                    let url = "/";
                    switch (item.title) {
                        case "首页":
                            url = "/";
                            break;
                        case "比赛":
                            url = "/match";
                            break;
                        case "专家":
                            url = "/expert";
                            break;
                        case "战术板":
                            url = "/tactical-board";
                            break;
                        case "我的":
                            url = "/user";
                            break;
                        default:
                            url = "/";
                    }

                    return {
                        ...item,
                        icon: item.imageUrl,
                        iconActive: item.iconActive,
                        url: url,
                    };
                });
            } else {
                // 使用默认菜单
                console.log('[Footer] API 返回无效，使用默认菜单');
                menuList.value = getChannelDefaultMenu();
            }

            isLoaded.value = true;
            console.log('[Footer] 菜单加载成功，已缓存');
        } catch (error) {
            console.error('[Footer] 菜单加载失败:', error);
            // 发生错误时使用默认菜单
            menuList.value = getChannelDefaultMenu();
            isLoaded.value = true; // 即使失败也标记为已加载，避免无限重试
        } finally {
            isLoading.value = false;
        }
    };

    /**
     * 根据渠道获取默认菜单
     */
    const getChannelDefaultMenu = () => {
        if (config.public.NUXT_CHANNEL === "fifa48") {
            return getDefaultMenuList("app");
        } else if (config.public.NUXT_CHANNEL === "jtj") {
            return getDefaultMenuList("jtj").filter(
                (item: any) => item.isVisible !== false
            );
        } else if (
            config.public.NUXT_CHANNEL === "jz0901" ||
            config.public.NUXT_CHANNEL === "test" ||
            config.public.NUXT_CHANNEL === "dev"
        ) {
            return getDefaultMenuList("app");
        } else {
            return getDefaultMenuList("hongkong");
        }
    };

    /**
     * 强制刷新菜单（清除缓存）
     */
    const refreshMenu = async () => {
        console.log('[Footer] 强制刷新菜单');
        isLoaded.value = false;
        await loadMenu();
    };

    return {
        menuList,
        isLoaded,
        isLoading,
        loadMenu,
        refreshMenu,
    };
};
