/**
 * @description  useFetch请求封装，useFetch失败时自动降级到$fetch
 **/
// 后端返回的数据类型
export interface ResOptions<T> {
  data: T;
  code?: number;
  status: T;
  errorMsg?: string;
  errorCode: T;
}

const fetch = async (url: string, options?: any, headers?: any) => {
  const route = useRoute();
  const token = useCookie("token");
  const userInfo = useCookie("userInfo");
  const lang = useCookie("lang");
  const sysType = useCookie("sysType");

  const config = useRuntimeConfig();

  // 确保从 query 参数获取最新值
  const currentToken = token.value || route.query.token || "";
  const currentLang = lang.value || route.query.lang || config.public.NUXT_LANG;
  const currentSysType = sysType.value || route.query.sysType || route.query.isFrom || route.query.is_From || 'M';

  // 可以设置默认headers
  const customHeaders = {
    token: currentToken,
    Lan: currentLang,
    sysType: currentSysType,
    ...headers
  };

  try {
    // 直接使用 $fetch，避免双重请求开销
    console.log(url,'urlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurlurl')
    const result = await $fetch(url, { 
      ...options, 
      headers: customHeaders 
    }) as ResOptions<any>;

    if (!result) {
      return Promise.reject(new Error('No data returned'));
    }

    // 处理业务逻辑
    if (result.errorCode === 3000 || result.errorCode === 3001) {
      token.value = null;
      userInfo.value = null;
      return Promise.reject(new Error('Authentication failed'));
    }

    if (result && result.status === "success") {
      return result;
    } else {
      if (result.errorMsg) showToast(result.errorMsg);
      return result;
    }
  } catch (fetchError) {
    console.error('Request failed for:', url, fetchError);
    return Promise.reject(fetchError);
  }
};

export default new (class useRequest {
  get(url: string, params?: any, headers?: any): Promise<any> {
    return fetch(url, { method: "get", params }, headers);
  }

  post(url: string, body?: any, headers?: any): Promise<any> {
    return fetch(url, { method: "post", body }, headers);
  }

  put(url: string, body?: any, headers?: any): Promise<any> {
    return fetch(url, { method: "put", body }, headers);
  }

  delete(url: string, body?: any, headers?: any): Promise<any> {
    return fetch(url, { method: "delete", body }, headers);
  }
})();
