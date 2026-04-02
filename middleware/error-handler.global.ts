// 全局路由守卫 - 可以在这里检测特定条件
export default defineNuxtRouteMiddleware((to, from) => {
    // 示例：检测特定路由模式
    // if (某些条件不满足) {
    //   throw createError({
    //     statusCode: 404,
    //     statusMessage: '页面不存在'
    //   });
    // }

    // 示例：检测用户权限
    // const user = useState('user');
    // if (to.path.startsWith('/admin') && !user.value?.isAdmin) {
    //   throw createError({
    //     statusCode: 403,
    //     statusMessage: '无权限访问'
    //   });
    // }
});
