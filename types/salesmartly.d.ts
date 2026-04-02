
export interface SaleSmartlyUser {
  /** 用户唯一标识符（必填） */
  id: string
  /** 用户姓名（必填） */
  name: string
  /** 用户手机号（可选） */
  phone?: string
  /** 用户邮箱（可选） */
  email?: string
  /** 用户语言偏好（可选，默认 'zh-CN'） */
  language?: string
}

/**
 * SaleSmartly 配置接口
 * 定义客服系统的运行时配置
 */
export interface SaleSmartlyConfig {
  /** SaleSmartly 脚本 URL（必填） */
  scriptUrl: string
  /** 自动加载的目标路由列表（必填） */
  targetRoutes: string[]
  /** 默认用户信息（可选） */
  user?: SaleSmartlyUser
}

/**
 * SaleSmartly API 接口
 * 定义 window.ssq 对象的类型
 */
export interface SaleSmartlyAPI {
  /** 设置登录用户信息 */
  push(command: 'setLoginInfo', data: {
    user_id: string
    user_name: string
    phone?: string
    email?: string
    language?: string
  }): void
  /** 通用命令推送 */
  push(command: string, ...args: any[]): void
}

/**
 * 脚本加载状态接口
 * 用于跟踪客服脚本的加载状态
 */
export interface ScriptLoadState {
  /** 脚本是否已加载 */
  loaded: boolean
  /** 脚本是否正在加载 */
  loading: boolean
  /** 加载错误信息 */
  error: Error | null
}

/**
 * 扩展全局 Window 接口
 * 添加 SaleSmartly 相关的全局变量和方法
 */
declare global {
  interface Window {
    /** SaleSmartly API 对象 */
    ssq?: SaleSmartlyAPI
    /** 全局加载方法 */
    loadSaleSmartly?: (user?: SaleSmartlyUser) => void
  }
}

/**
 * 扩展 Nuxt App 接口
 * 添加插件提供的方法
 */
declare module '#app' {
  interface NuxtApp {
    /** 加载 SaleSmartly 客服的方法 */
    $loadSaleSmartly: (user?: SaleSmartlyUser) => void
  }
}

/**
 * 扩展 Vue 组件实例接口
 * 使 $loadSaleSmartly 在组件中可用
 */
declare module 'vue' {
  interface ComponentCustomProperties {
    /** 加载 SaleSmartly 客服的方法 */
    $loadSaleSmartly: (user?: SaleSmartlyUser) => void
  }
}

export {}