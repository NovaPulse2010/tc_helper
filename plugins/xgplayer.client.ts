import 'xgplayer/dist/index.min.css';

export default defineNuxtPlugin((nuxtApp) => {
    // 延迟加载xgplayer，只在需要时才加载
    let playerModule: any = null;
    let hlsModule: any = null;
    let flvModule: any = null;

    const loadPlayer = async () => {
        if (!playerModule) {
            const [Player, HlsPlugin, FlvPlugin] = await Promise.all([
                import('xgplayer').then(m => m.default),
                import('xgplayer-hls').then(m => m.default),
                import('xgplayer-flv').then(m => m.default)
            ]);
            playerModule = Player;
            hlsModule = HlsPlugin;
            flvModule = FlvPlugin;
        }
        return {
            Player: playerModule,
            HlsPlugin: hlsModule,
            FlvPlugin: flvModule
        };
    };

    return {
        provide: {
            loadPlayer
        }
    }
})