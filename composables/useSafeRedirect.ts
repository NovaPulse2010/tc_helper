/**
 * 安全重定向组合式函数
 * 用于登录页面和需要登录验证的页面
 */
import {
    saveRedirectPath,
    getSafeRedirectPath,
    safeRedirectAfterLogin,
    isPreviousPageInternal,
    getAndClearRedirectPath,
    getAndClearExternalReferrer
} from '~/utils/safeRedirect';

/**
 * 登录成功后的安全重定向 composable
 */
export const useSafeRedirect = () => {
    const router = useRouter();
    const route = useRoute();

    /**
     * 登录成功后执行安全重定向
     * @param delay - 延迟跳转时间（毫秒），默认 1500ms
     * @param fallbackPath - 回退路径，默认为首页
     */
    const redirectAfterLogin = (delay: number = 1500, fallbackPath: string = '/') => {
        setTimeout(() => {
            safeRedirectAfterLogin(router, route, fallbackPath);
        }, delay);
    };

    /**
     * 立即执行安全重定向（不延迟）
     * @param fallbackPath - 回退路径
     */
    const redirectNow = (fallbackPath: string = '/') => {
        safeRedirectAfterLogin(router, route, fallbackPath);
    };

    /**
     * 安全返回上一页
     * 如果上一页不是本项目页面，则跳转到回退路径
     * @param fallbackPath - 回退路径
     */
    const safeGoBack = (fallbackPath: string = '/') => {

        // 特殊处理：如果当前页面是设置页面，直接跳转到个人中心
        const currentPath = location.pathname;
        if (currentPath === '/user/setting') {
            router.replace('/user');
            return;
        }

        // 特殊处理：如果当前页面是密码重置，且上一页是设置页面，直接返回
        if (currentPath === '/user/accountSettings') {
            const previousPath = history.state?.back;
            // 如果是从设置页面来的，直接返回（即使 setting 在 blockedPaths 中）
            if (previousPath === '/user/setting') {
                router.go(-1);
                return;
            }
            // 如果是从登录页来的，保持原有逻辑（下面会处理）
        }

        // 当登录几个特殊页面========start    
        // 检查来源页面是否为 login
        const referrer = document.referrer;
        const isFromLogin = history.state.back === "/login" || referrer.includes('/login');

        // 登录相关的页面，返回登录页面
        if (isFromLogin) {
            let loginBackArr = ['/protocol', '/user/accountSettings']
            let getCurrentPage = location.pathname;
            // 检查URL是否包含任何敏感路径
            const isLoginBackPage = loginBackArr.some(item => getCurrentPage.indexOf(item) >= 0);

            //from登录页，必须back到login的特殊页面
            if (isLoginBackPage) {
                router.push('/login');
                return;
            }
        }



        // 当登录几个特殊页面========end


        // 优先检查保存的路径
        const savedPath = getAndClearRedirectPath();
        if (savedPath) {
            router.replace(savedPath);
            return;
        }

        // 检查前一页是否安全
        if (isPreviousPageInternal()) {
            router.go(-1);
            return;
        }

        // 检查是否有保存的外部来源
        const externalReferrer = getAndClearExternalReferrer();
        if (externalReferrer) {
            console.log('[External Referrer] 返回到外部来源:', externalReferrer);
            window.location.href = externalReferrer;
            return;
        }

        // 回退到默认页面
        router.replace(fallbackPath);
    };

    return {
        redirectAfterLogin,
        redirectNow,
        safeGoBack
    };
};

/**
 * 跳转到登录页面时保存当前路径
 * 在各个需要登录的页面使用
 */
export const useLoginRedirect = () => {
    const router = useRouter();
    const route = useRoute();

    /**
     * 跳转到登录页，同时保存当前路径
     * 登录成功后会自动返回当前页面
     */
    const goToLogin = () => {
        // 保存当前路径到 sessionStorage
        const currentPath = route.fullPath;
        saveRedirectPath(currentPath);

        // 跳转到登录页，同时在 URL 中带上 redirect 参数（作为备份）
        router.push({
            path: '/login',
            query: {
                redirect: currentPath
            }
        });
    };

    /**
     * 使用 navigateTo 跳转到登录页
     * 适用于需要在服务端也能工作的场景
     */
    const navigateToLogin = () => {
        const currentPath = route.fullPath;
        saveRedirectPath(currentPath);

        return navigateTo({
            path: '/login',
            query: {
                redirect: currentPath
            }
        });
    };

    return {
        goToLogin,
        navigateToLogin
    };
};
