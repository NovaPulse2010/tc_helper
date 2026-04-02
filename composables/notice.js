
/**
 * 横屏检测工具
 * 用于检测设备是否为横屏状态
 */
export function useOrientation() {
  // 检测横屏状态
  const isLandscape = () => {
    // 客户端环境检查
    if (process.client) {
      try {
        // 方法1: 使用 screen.orientation API (现代浏览器)
        if (screen.orientation) {
          return screen.orientation.angle === 90 || screen.orientation.angle === 270;
        }
        
        // 方法2: 使用 window.orientation (iOS Safari)
        if (typeof window.orientation !== 'undefined') {
          return Math.abs(window.orientation) === 90;
        }
        
        // 方法3: 使用宽高比检测 (通用方案)
        const isRatioLandscape = window.innerWidth > window.innerHeight;
        return isRatioLandscape;
      } catch (error) {
        console.warn('横屏检测失败:', error);
        return false;
      }
    }
    return false;
  };

  // 获取方向信息
  const getOrientation = () => {
    if (process.client) {
      try {
        if (screen.orientation) {
          return screen.orientation.type;
        }
        if (typeof window.orientation !== 'undefined') {
          return Math.abs(window.orientation) === 90 ? 'landscape' : 'portrait';
        }
        return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
      } catch (error) {
        console.warn('获取方向信息失败:', error);
        return 'portrait';
      }
    }
    return 'portrait';
  };

  return {
    isLandscape,
    getOrientation
  };
}

/**
 * 横屏遮罩控制
 */
export function useLandscapeMask() {
  const { isLandscape } = useOrientation();
  let resizeListener = null;

  // 切换遮罩显示状态
  const toggleMask = () => {
    if (process.client) {
      try {
        const mask = document.getElementById('landscape-mask');
        if (mask) {
          const isLandscapeMode = isLandscape();
          mask.style.display = isLandscapeMode ? 'flex' : 'none';
          
          // 添加/移除横屏类名
          if (isLandscapeMode) {
            document.body.classList.add('landscape-mode');
          } else {
            document.body.classList.remove('landscape-mode');
          }
        }
      } catch (error) {
        console.warn('遮罩切换失败:', error);
      }
    }
  };

  // 初始化遮罩
  const initMask = () => {
    if (process.client) {
      // 初始状态设置
      toggleMask();
      
      // 监听窗口大小变化
      resizeListener = () => toggleMask();
      window.addEventListener('resize', resizeListener);
      
      // 监听方向变化 (如果支持)
      if (screen.orientation) {
        screen.orientation.addEventListener('change', resizeListener);
      }
      
      // 返回清理函数
      return () => {
        if (resizeListener) {
          window.removeEventListener('resize', resizeListener);
          if (screen.orientation) {
            screen.orientation.removeEventListener('change', resizeListener);
          }
        }
        // 清理body类名
        document.body.classList.remove('landscape-mode');
      };
    }
    return () => {};
  };

  return {
    toggleMask,
    initMask
  };
}

// 兼容旧版本导出
export default function toggleMask() {
  if (process.client) {
    const { isLandscape } = useOrientation();
    try {
      const mask = document.getElementById('landscape-mask');
      if (mask) {
        mask.style.display = isLandscape() ? 'flex' : 'none';
      }
    } catch (error) {
      console.warn('遮罩切换失败:', error);
    }
  }
}