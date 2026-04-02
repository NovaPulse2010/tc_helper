/**
 * SaleSmartly 在线客服系统插件
 * 
 * 功能特性：
 * - 按路由自动加载客服脚本
 * - 延迟加载优化首屏性能
 * - 用户信息自动同步
 * - SSR 安全（只在浏览器环境运行）
 * - 提供全局方法支持手动触发
 * - 脚本加载幂等性保证
 */

import { defineNuxtPlugin, useRoute, useRouter, useRuntimeConfig, useCookie } from '#app'
import type { SaleSmartlyUser } from '~/types/salesmartly'

// 配置：需要自动加载客服的目标路由
const TARGET_ROUTES = ['/match', '/user', '/expert', '/']

export default defineNuxtPlugin((nuxtApp) => {
  // SSR 安全检查：只在客户端环境执行
  if (!process.client) {
    console.log('[SaleSmartly] Skipping initialization in SSR environment')
    return
  }

  // 额外的运行时检查
  if (typeof window === 'undefined') {
    console.warn('[SaleSmartly] Window object not available, skipping initialization')
    return
  }

  // 获取运行时配置
  const config = useRuntimeConfig()
  const scriptUrl = config.public.salesmartly?.scriptUrl as string | undefined

  // 验证配置
  if (!scriptUrl) {
    console.error('[SaleSmartly] Script URL not configured. Please set SALESMARTLY_SCRIPT_URL in environment variables.')
    return
  }

  // 状态管理
  let scriptLoaded = false
  let currentUser: SaleSmartlyUser | undefined
  let mutationObserver: MutationObserver | null = null

  // 持久化的隐藏样式元素（全生命周期存在，只切换内容）
  const HIDE_STYLE_ID = 'salesmartly-hide-style'
  const HIDE_CSS = `
    /* 按 id/class/src 匹配 SaleSmartly 相关元素 */
    [id*="salesmartly"],
    [class*="salesmartly"],
    [id*="ssq"],
    [class*="ssq"],
    [data-salesmartly],
    iframe[src*="salesmartly"],
    iframe[src*="plugin-code"],
    /* 兜底：匹配任何 position:fixed 的 iframe（客服浮窗通常靠内联样式定位，没有特征 class） */
    iframe[style*="position: fixed"],
    iframe[style*="position:fixed"] {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  `

  /**
   * 确保持久化 style 标签存在并返回它
   */
  const ensureHideStyleElement = (): HTMLStyleElement => {
    let el = document.getElementById(HIDE_STYLE_ID) as HTMLStyleElement | null
    if (!el) {
      el = document.createElement('style')
      el.id = HIDE_STYLE_ID
      document.head.appendChild(el)
    }
    return el
  }

  // 页面初始化时立即注入隐藏样式（默认隐藏，只在目标路由才显示）
  ensureHideStyleElement().textContent = HIDE_CSS

  /**
   * 启动 MutationObserver 来监听并移除 SaleSmartly 浮窗
   * 防止浮窗在切换页面后重新出现
   */
  const startWidgetRemovalObserver = () => {
    if (mutationObserver) {
      mutationObserver.disconnect()
    }

    mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          // 检查新添加的节点
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const el = node as Element
              const id = el.getAttribute('id') || ''
              const className = el.getAttribute('class') || ''
              const src = el.getAttribute('src') || ''
              
              // 如果是 SaleSmartly 相关元素，立即移除
              if (id.includes('salesmartly') || 
                  id.includes('ssq') ||
                  className.includes('salesmartly') || 
                  className.includes('ssq') ||
                  src.includes('salesmartly')) {
                console.log('[SaleSmartly] Detected and removed widget element:', el.tagName)
                el.remove()
              }
            }
          })
        }
      })
    })

    // 开始观察 DOM 变化
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: false,
      characterData: false
    })

    console.log('[SaleSmartly] Widget removal observer started')
  }

  /**
   * 停止 MutationObserver
   */
  const stopWidgetRemovalObserver = () => {
    if (mutationObserver) {
      mutationObserver.disconnect()
      mutationObserver = null
      console.log('[SaleSmartly] Widget removal observer stopped')
    }
  }

  /**
   * 隐藏 SaleSmartly 浮窗
   * 通过向持久化 <style> 写入 CSS 来隐藏，不删除 DOM 元素（避免 SDK 重建竞争）
   */
  const removeSaleSmartlyWidget = () => {
    console.log('[SaleSmartly] removeSaleSmartlyWidget() called')
    try {
      // 确保 style 标签存在，并写入隐藏 CSS
      ensureHideStyleElement().textContent = HIDE_CSS
      console.log('[SaleSmartly] CSS hide applied')

      // 同时调用 SDK API 隐藏（双重保险）
      if (window.ssq && typeof window.ssq.push === 'function') {
        window.ssq.push('hide')
        console.log('[SaleSmartly] Widget hidden via API')
      }
    } catch (error) {
      console.error('[SaleSmartly] Error hiding widget:', error)
    }
  }

  /**
   * 显示 SaleSmartly 浮窗
   * 清空持久化 <style> 的内容，让浮窗恢复显示
   */
  const showSaleSmartlyWidget = () => {
    console.log('[SaleSmartly] showSaleSmartlyWidget() called')
    try {
      // 清空隐藏 CSS（保留 style 标签，避免 SDK 重建后又消失）
      const styleElement = document.getElementById(HIDE_STYLE_ID)
      if (styleElement) {
        styleElement.textContent = ''
        console.log('[SaleSmartly] CSS hide cleared, widget visible')
      }

      // 调用 SaleSmartly API 显示浮窗
      if (window.ssq && typeof window.ssq.push === 'function') {
        window.ssq.push('show')
        console.log('[SaleSmartly] Widget shown via API')
      }
    } catch (error) {
      console.error('[SaleSmartly] Error showing widget:', error)
    }
  }

  /**
   * 检查用户是否已登录
   * 检查 token 和 userInfo 两个 Cookie
   */
  const isUserLoggedIn = (): boolean => {
    const token = useCookie("token")
    const userInfo = useCookie("userInfo")
    
    const hasToken = !!(token.value && String(token.value).trim() !== '')
    const hasUserInfo = !!(userInfo.value && Object.keys(userInfo.value as any).length > 0)
    
    const isLoggedIn = hasToken && hasUserInfo
    
    // if (!isLoggedIn) {
    //   console.log('[SaleSmartly] User not logged in (missing token or userInfo)')
    // }
    
    return isLoggedIn
  }

  /**
   * 从 Cookie 获取用户信息
   * 根据用户要求，使用 useCookie("userInfo") 获取用户信息
   */
  const getUser = (): SaleSmartlyUser | undefined => {
    const userInfo = useCookie("userInfo")
    
    if (!userInfo.value) {
      console.log('[SaleSmartly] No user info found in cookie')
      return undefined
    }
    
    try {
      const user = userInfo.value as any
      
      // 验证必填字段
      if (!user.uid && !user.id) {
        console.warn('[SaleSmartly] User info missing required id field')
        return undefined
      }
      
      // 转换为 SaleSmartly 用户格式
      return {
        id: String(user.uid || user.id || ''),
        name: user.name || '访客',
        phone: user.mobile || user.phone || '',
        email: user.email || '',
        language: 'zh-CN'
      }
    } catch (error) {
      console.error('[SaleSmartly] Error parsing user info:', error)
      return undefined
    }
  }

  /**
   * 更新用户信息到 SaleSmartly
   * 调用 window.ssq.push('setLoginInfo', ...) 同步用户信息
   */
  const updateUserInfo = (userInfo?: SaleSmartlyUser) => {
    if (!userInfo) {
      console.log('[SaleSmartly] No user info to update')
      return
    }

    try {
      if (window.ssq && typeof window.ssq.push === 'function') {
        window.ssq.push('setLoginInfo', {
          user_id: userInfo.id,
          user_name: userInfo.name,
          phone: userInfo.phone || '',
          email: userInfo.email || '',
          language: userInfo.language || 'zh-CN'
        })
        console.log('[SaleSmartly] User info updated:', {
          id: userInfo.id,
          name: userInfo.name
        })
        currentUser = userInfo
      } else {
        console.warn('[SaleSmartly] API not available (window.ssq not found)')
      }
    } catch (error) {
      console.error('[SaleSmartly] Failed to update user info:', error)
    }
  }

  /**
   * 加载 SaleSmartly 脚本
   * 实现延迟加载和幂等性保证
   */
  // const loadScript = (userInfo?: SaleSmartlyUser) => {
  //   // 如果脚本已加载，只更新用户信息
  //   if (scriptLoaded) {
  //     console.log('[SaleSmartly] Script already loaded, updating user info only')
  //     updateUserInfo(userInfo || currentUser)
  //     return
  //   }

  //   // 延迟加载：等待页面完全加载后再加载脚本
  //   window.addEventListener('load', () => {
  //     console.log('[SaleSmartly] Starting script load...')
      
  //     const script = document.createElement('script')
  //     script.src = scriptUrl
  //     script.defer = true
      
  //     script.onload = () => {
  //       console.log('[SaleSmartly] Script loaded successfully')
  //       scriptLoaded = true
        
  //       // 脚本加载完成后更新用户信息
  //       const user = userInfo || currentUser || getUser()
  //       updateUserInfo(user)
  //     }
      
  //     script.onerror = (error) => {
  //       console.error('[SaleSmartly] Script load failed:', error)
  //       // 不抛出异常，避免影响主应用
  //     }
      
  //     document.head.appendChild(script)
  //   })
  // }

    /**
   * 加载 SaleSmartly 脚本
   * 实现延迟加载和幂等性保证
   */
  const loadScript = (userInfo?: SaleSmartlyUser) => {
    // 检查用户是否已登录
    if (!isUserLoggedIn()) {
      console.log('[SaleSmartly] Cannot load script: user not logged in')
      return
    }

    // 如果脚本已加载，只更新用户信息
    if (scriptLoaded) {
      console.log('[SaleSmartly] Script already loaded, updating user info only')
      updateUserInfo(userInfo || currentUser)
      return
    }

    // 实际加载脚本的函数
    const doLoad = () => {
      console.log('[SaleSmartly] Starting script load...')
      
      const script = document.createElement('script')
      script.src = scriptUrl
      script.defer = true
      
      script.onload = () => {
        console.log('[SaleSmartly] Script loaded successfully')
        scriptLoaded = true
        
        // 脚本加载完成后更新用户信息
        const user = userInfo || currentUser || getUser()
        updateUserInfo(user)
      }
      
      script.onerror = (error) => {
        console.error('[SaleSmartly] Script load failed:', error)
        // 不抛出异常，避免影响主应用
      }
      
      document.head.appendChild(script)
    }

    // 检查页面是否已经加载完成
    if (document.readyState === 'complete') {
      // 页面已加载完成，直接执行
      console.log('[SaleSmartly] Page already loaded, loading script immediately')
      doLoad()
    } else {
      // 页面还在加载，等待 load 事件
      console.log('[SaleSmartly] Waiting for page load event...')
      window.addEventListener('load', doLoad, { once: true })
    }
  }


  /**
   * 检查当前路由是否为目标路由
   */
  const isTargetRoute = (path: string): boolean => {
    return TARGET_ROUTES.includes(path)
  }

  /**
   * 全局加载方法
   * 支持手动触发加载，可传入用户信息
   */
  const loadSaleSmartly = (user?: SaleSmartlyUser) => {
    console.log('[SaleSmartly] Manual load triggered')
    const userInfo = user || currentUser || getUser()
    loadScript(userInfo)
  }

  // 获取路由实例
  const route = useRoute()
  const router = useRouter()

  // 首次页面加载时检查当前路由
  const tryAutoLoad = () => {
    // 检查用户是否已登录
    if (!isUserLoggedIn()) {
      console.log('[SaleSmartly] Skipping auto-load: user not logged in')
      return
    }

    if (isTargetRoute(route.path)) {
      console.log('[SaleSmartly] Auto-loading on target route:', route.path)
      const user = getUser()
      loadScript(user)
    } else {
      console.log('[SaleSmartly] Current route is not a target route:', route.path)
    }
  }

  // 执行首次自动加载检查
  tryAutoLoad()

  // 注册路由切换监听器
  router.afterEach((to) => {
    console.log('[SaleSmartly] Route changed to:', to.path)
    
    // 检查用户是否已登录
    if (!isUserLoggedIn()) {
      console.log('[SaleSmartly] Skipping route handler: user not logged in')
      // 用户未登录，移除浮窗并停止观察
      removeSaleSmartlyWidget()
      stopWidgetRemovalObserver()
      return
    }
    
    if (isTargetRoute(to.path)) {
      console.log('[SaleSmartly] Target route detected, loading/refreshing...')
      // 停止移除观察器，允许浮窗显示
      stopWidgetRemovalObserver()
      // 显示浮窗
      showSaleSmartlyWidget()
      
      const user = getUser()
      
      if (scriptLoaded) {
        // 脚本已加载，只刷新用户信息
        updateUserInfo(user)
      } else {
        // 脚本未加载，执行加载
        loadScript(user)
      }
    } else {
      // 切换到非目标路由，移除浮窗并启动观察器防止重新出现
      console.log('[SaleSmartly] Non-target route detected, removing widget')
      removeSaleSmartlyWidget()
      // 启动观察器，防止浮窗在切换页面后重新出现
      startWidgetRemovalObserver()
    }
  })

  // 通过 Nuxt 插件系统暴露方法
  nuxtApp.provide('loadSaleSmartly', loadSaleSmartly)

  // 暴露到 window 全局对象
  if (typeof window !== 'undefined') {
    (window as any).loadSaleSmartly = loadSaleSmartly
    console.log('[SaleSmartly] Global method exposed to window.loadSaleSmartly')
  }

  // 监听登出事件：定期检查登录状态
  // 当用户登出时（token 被清除），移除浮窗
  let lastLoginState = isUserLoggedIn()
  
  const checkLoginStateInterval = setInterval(() => {
    const currentLoginState = isUserLoggedIn()
    
    // 检测到登出事件（从已登录变为未登录）
    if (lastLoginState && !currentLoginState) {
      console.log('[SaleSmartly] User logged out, hiding widget')
      removeSaleSmartlyWidget()
      // 重启 MutationObserver，防止 SDK 在登出后仍重建浮窗
      startWidgetRemovalObserver()
      // 注意：不重置 scriptLoaded，脚本 <script> 标签已注入 DOM，
      // 重置会导致再次进入目标路由时重复注入脚本
    }
    
    lastLoginState = currentLoginState
  }, 1000) // 每秒检查一次

  console.log('[SaleSmartly] Plugin initialized successfully')
})
