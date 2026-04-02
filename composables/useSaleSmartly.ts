import { ref, readonly } from 'vue'
import { useNuxtApp } from '#app'
import type { Ref } from 'vue'
import type { SaleSmartlyUser } from '~/types/salesmartly'

/**
 * useSaleSmartly 返回值接口
 */
export interface UseSaleSmartlyReturn {
  /** 加载客服服务的方法 */
  loadCustomerService: (userInfo?: SaleSmartlyUser) => void
  /** 客服是否已加载（只读） */
  isLoaded: Readonly<Ref<boolean>>
  /** 客服是否正在加载（只读） */
  isLoading: Readonly<Ref<boolean>>
}

export function useSaleSmartly(): UseSaleSmartlyReturn {
  const { $loadSaleSmartly } = useNuxtApp()
  
  // 响应式状态
  const isLoaded = ref(false)
  const isLoading = ref(false)

  /**
   * 加载客服服务
   * 
   * @param {SaleSmartlyUser} [userInfo] - 可选的用户信息
   */
  const loadCustomerService = (userInfo?: SaleSmartlyUser) => {
    // 如果已加载，直接返回
    if (isLoaded.value) {
      console.log('[useSaleSmartly] Customer service already loaded')
      return
    }

    // 如果正在加载，避免重复调用
    if (isLoading.value) {
      console.log('[useSaleSmartly] Customer service is already loading')
      return
    }

    isLoading.value = true

    try {
      // 调用插件提供的全局方法
      $loadSaleSmartly(userInfo)
      
      // 标记为已加载
      isLoaded.value = true
      
      console.log('[useSaleSmartly] Customer service loaded successfully')
    } catch (error) {
      console.error('[useSaleSmartly] Failed to load customer service:', error)
      // 加载失败时重置状态
      isLoaded.value = false
    } finally {
      isLoading.value = false
    }
  }

  return {
    loadCustomerService,
    isLoaded: readonly(isLoaded),
    isLoading: readonly(isLoading)
  }
}