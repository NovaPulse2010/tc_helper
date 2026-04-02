/**
 * 登录重定向中间件
 * 
 * 功能：
 * 1. 当用户跳转到登录页时，自动保存当前页面路径
 * 2. 登录成功后可以安全地返回之前的页面
 * 3. 防止开放重定向（Open Redirect）漏洞
 * 
 * 使用场景：
 * - 用户从外部网站直接访问项目页面
 * - 操作需要登录时跳转到登录页
 * - 登录成功后需要返回之前的页面
 */
import { saveRedirectPath, isSafeInternalUrl } from '~/utils/safeRedirect';

export default defineNuxtRouteMiddleware((to, from) => {
    // 只在客户端执行
    if (import.meta.server) return;

    // 登录相关页面路径
    const loginPaths = ['/login', '/emailLogin', '/logout', '/protocol','user/accountSettings'];
    

    // 检查是否正在跳转到登录页
    const isGoingToLogin = loginPaths.some(path => to.path === path || to.path.startsWith(path + '/'));

    // 检查是否从非登录页跳转到登录页
    const isFromNonLoginPage = !loginPaths.some(path => from.path === path || from.path.startsWith(path + '/'));

    if (isGoingToLogin && isFromNonLoginPage) {
        // 保存来源页面路径
        const fromPath = from.fullPath;

        // 只保存有效的内部路径
        if (fromPath && fromPath !== '/' && isSafeInternalUrl(fromPath)) {
            saveRedirectPath(fromPath);
            console.log('[Login Redirect] 已保存来源页面:', fromPath);
        }

        // 如果 URL 中已经有 redirect 参数，也验证并保存
        const redirectQuery = to.query.redirect;
        if (redirectQuery && typeof redirectQuery === 'string' && isSafeInternalUrl(redirectQuery)) {
            saveRedirectPath(redirectQuery);
            console.log('[Login Redirect] 已保存 redirect 参数:', redirectQuery);
        }
    }
});
