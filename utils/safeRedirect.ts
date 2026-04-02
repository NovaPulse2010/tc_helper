/**
 * 安全重定向工具
 * 防止开放重定向（Open Redirect）漏洞
 * 
 * 问题场景：
 * 1. 用户在浏览器打开外部网站（如 baidu.com）
 * 2. 在地址栏复制本项目 URL 访问
 * 3. 操作后需要登录，跳转到登录页
 * 4. 登录成功后使用 history.back() 或 router.go(-1)
 * 5. 结果跳回了外部网站
 * 
 * 解决方案：
 * 1. 验证跳转 URL 是否属于本项目域名
 * 2. 使用 redirect 查询参数保存登录前的内部路径
 * 3. 登录成功后安全跳转
 */

// 存储登录前页面路径的 key
const REDIRECT_PATH_KEY = 'login_redirect_path';

// 存储外部来源 URL 的 key
const EXTERNAL_REFERRER_KEY = 'external_referrer_url';

// 信任的外部域名白名单
const TRUSTED_EXTERNAL_DOMAINS = [
    'testm.jiezuscores.com',
    'm.okayscore.com',
    'jiezuscores.com',
    'okayscore.com'
];

/**
 * 验证 URL 是否为安全的内部路径
 * @param url - 要验证的 URL 或路径
 * @returns boolean - 是否安全
 */
export const isSafeInternalUrl = (url: string | undefined | null): boolean => {
    if (!url) return false;

    // 空字符串不安全
    if (url.trim() === '') return false;
    
    // 排除一些敏感路径
    const blockedPaths = ['/login', '/emailLogin', '/logout', '/protocol', '/user/accountSettings', '/online_chat', '/user/setting'];
    
    // 检查URL是否包含任何敏感路径
    const containsBlockedPath = blockedPaths.some(item => url.indexOf(item) >= 0);
    if (containsBlockedPath) {
        return false;
    }


    // 1. 相对路径（以 / 开头，但不是 // 开头）是安全的
    if (url.startsWith('/') && !url.startsWith('//')) {    

        const normalizedPath = url.split('?')[0].split('#')[0];
        if (blockedPaths.includes(normalizedPath)) {
            return false;
        }
        return true;
    }
    // 2. 检查是否为完整 URL
    try {
        const parsed = new URL(url);
        const currentHost = typeof window !== 'undefined' ? window.location.host : '';

        // 只允许同域名
        if (parsed.host === currentHost) {
            // 确保协议也是安全的
            if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
                return true;
            }
        }

        return false;
    } catch {
        // 如果解析失败，可能是相对路径格式不正确
        return false;
    }
};

/**
 * 验证外部 URL 是否在信任的域名白名单中
 * @param url - 要验证的外部 URL
 * @returns boolean - 是否为信任的外部域名
 */
export const isTrustedExternalUrl = (url: string | undefined | null): boolean => {
    if (!url) return false;

    try {
        const parsed = new URL(url);
        
        // 确保协议是安全的
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return false;
        }

        // 检查域名是否在白名单中
        const hostname = parsed.hostname;
        return TRUSTED_EXTERNAL_DOMAINS.some(domain => {
            // 支持完全匹配或子域名匹配
            return hostname === domain || hostname.endsWith('.' + domain);
        });
    } catch {
        return false;
    }
};

/**
 * 保存外部来源 URL 到 sessionStorage
 * 仅保存信任的外部域名
 * @param referrerUrl - 外部来源 URL
 */
export const saveExternalReferrer = (referrerUrl: string): void => {
    if (typeof window === 'undefined') return;

    if (isTrustedExternalUrl(referrerUrl)) {
        try {
            sessionStorage.setItem(EXTERNAL_REFERRER_KEY, referrerUrl);
            console.log('[External Referrer] 已保存外部来源:', referrerUrl);
        } catch (e) {
            console.warn('无法保存外部来源到 sessionStorage:', e);
        }
    }
};

/**
 * 获取并清除保存的外部来源 URL
 * @returns string | null - 保存的外部来源 URL 或 null
 */
export const getAndClearExternalReferrer = (): string | null => {
    if (typeof window === 'undefined') return null;

    try {
        const referrerUrl = sessionStorage.getItem(EXTERNAL_REFERRER_KEY);
        if (referrerUrl) {
            sessionStorage.removeItem(EXTERNAL_REFERRER_KEY);
            // 二次验证
            if (isTrustedExternalUrl(referrerUrl)) {
                return referrerUrl;
            }
        }
    } catch (e) {
        console.warn('无法从 sessionStorage 读取外部来源:', e);
    }

    return null;
};

/**
 * 获取安全的重定向路径
 * @param requestedUrl - 请求的重定向 URL
 * @param fallbackPath - 如果不安全，使用的回退路径
 * @returns string - 安全的重定向路径
 */
export const getSafeRedirectPath = (
    requestedUrl: string | undefined | null,
    fallbackPath: string = '/'
): string => {
    if (isSafeInternalUrl(requestedUrl)) {
        // 如果是完整 URL，提取路径部分
        if (requestedUrl!.startsWith('http')) {
            try {
                const parsed = new URL(requestedUrl!);
                return parsed.pathname + parsed.search + parsed.hash;
            } catch {
                return fallbackPath;
            }
        }
        return requestedUrl!;
    }

    return fallbackPath;
};

/**
 * 保存登录前的页面路径到 sessionStorage
 * 仅保存安全的内部路径
 * @param path - 当前页面路径
 */
export const saveRedirectPath = (path: string): void => {
    if (typeof window === 'undefined') return;

    if (isSafeInternalUrl(path)) {
        try {
            sessionStorage.setItem(REDIRECT_PATH_KEY, path);
        } catch (e) {
            console.warn('无法保存重定向路径到 sessionStorage:', e);
        }
    }
};

/**
 * 获取并清除保存的登录前页面路径
 * @returns string | null - 保存的路径或 null
 */
export const getAndClearRedirectPath = (): string | null => {
    if (typeof window === 'undefined') return null;

    try {
        const path = sessionStorage.getItem(REDIRECT_PATH_KEY);
        if (path) {
            sessionStorage.removeItem(REDIRECT_PATH_KEY);
            // 二次验证
            if (isSafeInternalUrl(path)) {
                return path;
            }
        }
    } catch (e) {
        console.warn('无法从 sessionStorage 读取重定向路径:', e);
    }

    return null;
};

/**
 * 检查浏览器历史中的前一页是否为本项目内部页面
 * 注意：这个方法只能检查 history.state，不能检查外部来源
 * @returns boolean
 */
export const isPreviousPageInternal = (): boolean => {
    if (typeof window === 'undefined') return false;

    try {
        // history.state.back 包含了 Vue Router 记录的前一个路由路径
        const backPath = history.state?.back;

        if (backPath && typeof backPath === 'string') {
            return isSafeInternalUrl(backPath);
        }

        // 如果没有 back 信息，说明可能是直接访问或从外部进入
        return false;
    } catch {
        return false;
    }
};

/**
 * 安全返回上一页或跳转到默认页面
 * @param router - Vue Router 实例
 * @param fallbackPath - 回退路径，默认为首页
 */
export const safeGoBack = (
    router: any,
    fallbackPath: string = '/'
): void => {
    
    // 1. 检查前一页是否为内部页面
    if (isPreviousPageInternal()) {
        router.go(-1);
        return;
    }

    // 2. 优先使用从登录页面保存的路径
    const savedPath = getAndClearRedirectPath();
    if (savedPath) {
        router.replace(savedPath);
        return;
    }

    // 3. 检查是否有保存的外部来源
    const externalReferrer = getAndClearExternalReferrer();
    if (externalReferrer) {
        console.log('[External Referrer] 返回到外部来源:', externalReferrer);
        window.location.href = externalReferrer;
        return;
    }

    // 4. 默认跳转到首页
    router.replace(fallbackPath);
};

/**
 * 登录成功后的安全重定向
 * 按优先级检查多个来源：
 * 1. URL 中的 redirect 查询参数
 * 2. sessionStorage 中保存的路径
 * 3. history.state.back
 * 4. 回退到首页
 * 
 * @param router - Vue Router 实例
 * @param route - 当前路由对象
 * @param fallbackPath - 回退路径
 */
export const safeRedirectAfterLogin = (
    router: any,
    route: any,
    fallbackPath: string = '/'
): void => {
    // 1. 检查 URL 中的 redirect 参数
    const redirectQuery = route.query?.redirect;
    if (redirectQuery && isSafeInternalUrl(redirectQuery as string)) {
        router.replace(getSafeRedirectPath(redirectQuery as string, fallbackPath));
        return;
    }

    // 2. 检查 sessionStorage
    const savedPath = getAndClearRedirectPath();
    if (savedPath) {
        router.replace(savedPath);
        return;
    }

    // 3. 检查 history.state.back
    if (isPreviousPageInternal()) {
        router.go(-1);
        return;
    }

    // 4. 默认跳转
    router.replace(fallbackPath);
};
