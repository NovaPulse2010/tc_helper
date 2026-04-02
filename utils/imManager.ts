/**
 * 腾讯云 IM 全局单例管理器
 * 用于避免重复登录，复用 IM 实例
 * 
 * 注意：所有腾讯云 SDK 都使用动态导入，避免 ES Module 解析问题
 */

// IM 实例状态
interface IMState {
    isInitialized: boolean;
    isLoggedIn: boolean;
    currentUserId: string | null;
    SDKAppID: number | null;
}

// 缓存动态导入的模块
let cachedModules: {
    useLoginState?: any;
    useConversationListState?: any;
    TUICustomerServer?: any;
    TUIChatEngine?: any;
} = {};

/**
 * 动态加载腾讯云 SDK 模块
 */
async function loadSDKModules() {
    if (cachedModules.useLoginState && cachedModules.TUICustomerServer) {
        return cachedModules;
    }
    
    console.log('[IM单例] 开始动态加载 SDK 模块...');
    
    const [chatUikitModule, customerModule, engineModule] = await Promise.all([
        import('@tencentcloud/chat-uikit-vue3'),
        import('../src/ai-desk-customer-vue'),
        import('@tencentcloud/chat-uikit-engine'),
    ]);
    
    cachedModules = {
        useLoginState: chatUikitModule.useLoginState,
        useConversationListState: chatUikitModule.useConversationListState,
        TUICustomerServer: customerModule.default,
        TUIChatEngine: engineModule.default,
    };
    
    console.log('[IM单例] SDK 模块加载完成');
    return cachedModules;
}

class IMManager {
    private state: IMState = {
        isInitialized: false,
        isLoggedIn: false,
        currentUserId: null,
        SDKAppID: null,
    };

    private initPromise: Promise<void> | null = null;
    private loginPromise: Promise<void> | null = null;

    /**
     * 检查是否已初始化且登录
     */
    isReady(): boolean {
        return this.state.isInitialized && this.state.isLoggedIn;
    }

    /**
     * 检查是否是同一个用户
     */
    isSameUser(userId: string, appId: number): boolean {
        return (
            this.state.currentUserId === userId &&
            this.state.SDKAppID === appId
        );
    }

    /**
     * 初始化并登录 IM
     */
    async initAndLogin(params: {
        SDKAppID: number;
        userID: string;
        userSig: string;
        nickName: string;
        avatar: string;
    }): Promise<void> {
        // 检查是否在浏览器环境
        if (typeof window === 'undefined') {
            console.warn('[IM单例] 服务器端渲染环境，跳过IM初始化');
            return;
        }
        
        // 如果已经是同一个用户登录且状态正常，直接复用
        // 但需要确保 TUICustomerServer 也是正常状态
        if (this.isSameUser(params.userID, params.SDKAppID) && this.isReady()) {
            console.log('[IM单例] 已登录同一用户，尝试复用');
            
            // 检查 TUICustomerServer 的状态
            try {
                const { TUICustomerServer } = await loadSDKModules();
                const loggedInUserID = TUICustomerServer.getLoggedInUserID?.();
                
                if (loggedInUserID === params.userID) {
                    console.log('[IM单例] TUICustomerServer 状态正常，直接复用');
                    return;
                } else {
                    console.log('[IM单例] TUICustomerServer 状态不一致，需要重新初始化');
                    // 重置状态
                    this.state.isInitialized = false;
                    this.state.isLoggedIn = false;
                }
            } catch (e) {
                console.error('[IM单例] 检查 TUICustomerServer 状态失败:', e);
                // 重置状态，重新初始化
                this.state.isInitialized = false;
                this.state.isLoggedIn = false;
            }
        }

        // 如果是不同用户，需要先登出
        if (this.state.isLoggedIn && !this.isSameUser(params.userID, params.SDKAppID)) {
            console.log('[IM单例] 检测到不同用户，先登出');
            await this.logout();
        }

        // 如果正在初始化，等待完成
        if (this.initPromise) {
            console.log('[IM单例] 正在初始化，等待完成...');
            await this.initPromise;
            return;
        }

        // 开始初始化流程
        this.initPromise = this._doInitAndLogin(params);

        try {
            await this.initPromise;
        } finally {
            this.initPromise = null;
        }
    }

    /**
     * 实际的初始化和登录逻辑
     */
    private async _doInitAndLogin(params: {
        SDKAppID: number;
        userID: string;
        userSig: string;
        nickName: string;
        avatar: string;
    }): Promise<void> {
        try {
            console.log('[IM单例] 开始初始化客服SDK');
            
            // 动态加载 SDK 模块
            const { TUICustomerServer } = await loadSDKModules();

            // TUICustomerServer.initWithProfile 内部会：
            // 1. 调用 TUIChatEngine.login() 登录
            // 2. 调用 switchConversation() 切换到客服会话
            // 所以我们只需要调用这一个方法即可
            await TUICustomerServer.initWithProfile({
                SDKAppID: params.SDKAppID,
                userID: params.userID,
                userSig: params.userSig,
                nickName: params.nickName,
                avatar: params.avatar,
            });
            
            this.state.isInitialized = true;
            this.state.isLoggedIn = true;
            this.state.currentUserId = params.userID;
            this.state.SDKAppID = params.SDKAppID;
            console.log('[IM单例] 客服SDK初始化和登录完成');
        } catch (error) {
            console.error('[IM单例] 初始化或登录失败:', error);
            // 重置状态
            this.state.isInitialized = false;
            this.state.isLoggedIn = false;
            throw error;
        }
    }

    /**
     * 登出
     */
    async logout(): Promise<void> {
        if (!this.state.isLoggedIn) {
            return;
        }
        try {
            // 动态加载 SDK 模块
            const { TUIChatEngine } = await loadSDKModules();
            
            // 调用 IM 的登出方法
            if (TUIChatEngine?.logout) {
                await TUIChatEngine.logout();
            }
            console.log('[IM单例] 已登出');
        } catch (error) {
            console.error('[IM单例] 登出失败:', error);
        } finally {
            this.state.isLoggedIn = false;
            this.state.currentUserId = null;
            this.state.SDKAppID = null;
        }
    }

    /**
     * 打开客服会话
     */
    async openConversation(conversationId: string): Promise<void> {
        if (!this.isReady()) {
            throw new Error('IM未初始化或未登录');
        }

        // 验证会话ID是否有效（不应该是URL格式）
        if (!conversationId || conversationId.startsWith('http')) {
            console.warn('[IM单例] 会话ID无效，使用默认客服会话');
            conversationId = 'C2Cadministrator';
        }

        try {
            console.log('[IM单例] 客服会话ID:', conversationId);
            
            // 动态加载 SDK 模块
            const { useConversationListState, TUICustomerServer } = await loadSDKModules();
            
            let conversationActivated = false;
            
            // 检查会话ID是否是客服会话
            if (typeof TUICustomerServer?.isCustomerConversation === 'function') {
                const isCustomerConv = TUICustomerServer.isCustomerConversation(conversationId);
                console.log('[IM单例] 当前会话是否为客服会话:', isCustomerConv);
            }
            
            try {
                // 方式1: 使用TUICustomerServer的switchConversation方法
                if (typeof TUICustomerServer?.switchConversation === 'function') {
                    await TUICustomerServer.switchConversation(conversationId);
                    console.log('[IM单例] 使用TUICustomerServer.switchConversation切换会话成功');
                    conversationActivated = true;
                }
            } catch (error) {
                console.error('[IM单例] 使用TUICustomerServer.switchConversation切换会话失败:', error);
            }
            
            if (!conversationActivated) {
                try {
                    // 方式2: 使用useConversationListState的setActiveConversation方法
                    const { setActiveConversation } = useConversationListState();
                    if (typeof setActiveConversation === 'function') {
                        await setActiveConversation(conversationId);
                        console.log('[IM单例] 使用useConversationListState.setActiveConversation激活会话成功');
                        conversationActivated = true;
                    }
                } catch (error) {
                    console.error('[IM单例] 使用useConversationListState.setActiveConversation激活会话失败:', error);
                }
            }
            
            if (!conversationActivated) {
                try {
                    // 方式3: 直接触发会话窗口显示
                    const customerServiceUI = document.querySelector('.tui-customer-service-chat');
                    if (customerServiceUI) {
                        customerServiceUI.classList.remove('hidden');
                        customerServiceUI.classList.add('visible');
                        console.log('[IM单例] 直接显示客服会话UI成功');
                        conversationActivated = true;
                    }
                } catch (error) {
                    console.error('[IM单例] 直接显示客服会话UI失败:', error);
                }
            }
            
            // 清除会话未读计数
            if (conversationActivated) {
                try {
                    if (typeof TUICustomerServer?.clearConversationUnreadCount === 'function') {
                        await TUICustomerServer.clearConversationUnreadCount(conversationId);
                        console.log('[IM单例] 清除会话未读计数成功');
                    }
                } catch (error) {
                    console.error('[IM单例] 清除会话未读计数失败:', error);
                }
            }
            
            if (conversationActivated) {
                console.log('[IM单例] 客服会话已成功激活:', conversationId);
            } else {
                console.warn('[IM单例] 所有会话激活方式均失败，用户可能需要手动发起会话');
            }
        } catch (error) {
            console.error('[IM单例] 激活会话过程发生错误:', error);
        }
    }

    /**
     * 重置状态（用于重新登录或特殊情况）
     */
    async reset(): Promise<void> {
        console.log('[IM单例] 开始重置状态...');
        
        // 如果已登录，先登出
        if (this.state.isLoggedIn || this.state.isInitialized) {
            try {
                const { TUICustomerServer, TUIChatEngine } = await loadSDKModules();
                
                // 先调用 TUICustomerServer 的 unInit 方法
                if (TUICustomerServer?.unInit) {
                    try {
                        await TUICustomerServer.unInit();
                        console.log('[IM单例] TUICustomerServer.unInit 成功');
                    } catch (e) {
                        console.error('[IM单例] TUICustomerServer.unInit 失败:', e);
                    }
                }
                
                // 再调用 TUIChatEngine 的 logout 方法
                if (TUIChatEngine?.logout) {
                    try {
                        await TUIChatEngine.logout();
                        console.log('[IM单例] TUIChatEngine.logout 成功');
                    } catch (e) {
                        console.error('[IM单例] TUIChatEngine.logout 失败:', e);
                    }
                }
            } catch (error) {
                console.error('[IM单例] 重置时登出失败:', error);
            }
        }
        
        this.state = {
            isInitialized: false,
            isLoggedIn: false,
            currentUserId: null,
            SDKAppID: null,
        };
        this.initPromise = null;
        this.loginPromise = null;
        console.log('[IM单例] 状态已重置');
    }
}

// 导出全局单例
export const imManager = new IMManager();
