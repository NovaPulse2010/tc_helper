import { defineNuxtPlugin } from '#app'
import { useCookie } from '#app'
import { imManager } from '~/utils/imManager'

export default defineNuxtPlugin((nuxtApp) => {
  // 定义用户信息失效处理函数
  const handleUserInfoExpired = () => {
    console.log('用户信息已失效，跳转到登录页面')
    
    // 清除用户登录信息
    const token = useCookie("token")
    const userInfo = useCookie("userInfo")
    
    token.value = null
    userInfo.value = null
    
    // 清除相关的sessionStorage和localStorage信息
    sessionStorage.removeItem('customerServiceIMInfo')
    sessionStorage.removeItem('customerServiceIMInfoTime')
    localStorage.removeItem('channelId')
    localStorage.removeItem('promotionChannelId')
    
    // 退出IM登录
    imManager.logout()
    
    // 跳转到登录页面，不允许返回
    nuxtApp.$router.replace('/login')
  }
  
  // 将方法提供给Vue组件使用
  nuxtApp.provide('handleUserInfoExpired', handleUserInfoExpired)
})