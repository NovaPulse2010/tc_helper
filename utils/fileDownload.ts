import { saveAs } from "file-saver";

export async function downloadFile(
  fileData: Blob | string | ArrayBuffer | Uint8Array,
  filename: string,
  options?: { mimeType?: string; extension?: string }
): Promise<{ success: boolean; error?: unknown }> {
  try {
    // 检测设备类型
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isAndroid = /Android/i.test(navigator.userAgent);
    const isWechat = /MicroMessenger/.test(navigator.userAgent);
    const isSafari = /Safari/i.test(navigator.userAgent) && !/Chrome/i.test(navigator.userAgent);
    
    // 检测是否处于APP环境
    const isApp = isAndroid && typeof window !== 'undefined' && typeof (window as any).AppInterface !== 'undefined' || 
                  isIOS && typeof window !== 'undefined' && typeof (window as any).webkit !== 'undefined' && typeof (window as any).webkit.messageHandlers !== 'undefined';
    
    // 微信内置浏览器特殊处理
    if (isWechat) {
      throw new Error("WechatBrowser");
    }
    
    // APP环境下直接调用原生API保存到相册
    if (isApp) {
      try {
        // 将图片数据转换为DataURL或Blob URL
        let imageUrl = '';
        
        if (typeof fileData === "string") {
          if (fileData.startsWith("data:")) {
            // 如果已经是DataURL，直接使用
            imageUrl = fileData;
          } else if (/^(https?:)?\/\//i.test(fileData)) {
            // 外部图片URL，直接使用
            imageUrl = fileData;
          } else {
            // Base64字符串，转换为DataURL
            const mime = options?.mimeType ?? guessMimeType(filename, options?.extension);
            imageUrl = `data:${mime};base64,${fileData}`;
          }
        } else {
          // Blob或ArrayBuffer等类型，转换为DataURL
          const blob = await toBlob(fileData, options?.mimeType ?? guessMimeType(filename, options?.extension));
          imageUrl = URL.createObjectURL(blob);
        }
        
        // 根据平台调用不同的原生API
        if (isAndroid && typeof (window as any).AppInterface !== 'undefined') {
          // Android APP环境
          (window as any).AppInterface.saveImageToGallery(imageUrl, filename);
          return { success: true };
        } else if (isIOS && typeof (window as any).webkit !== 'undefined' && typeof (window as any).webkit.messageHandlers.saveImageToGallery !== 'undefined') {
          // iOS APP环境
          (window as any).webkit.messageHandlers.saveImageToGallery.postMessage({ imageUrl, filename });
          return { success: true };
        }
      } catch (appError) {
        console.log('APP原生API保存失败，使用web fallback:', appError);
        // 原生API调用失败，继续使用web保存逻辑
      }
    }
    
    // 外部图片URL直接处理（包括协议相对URL，如//example.com/image.jpg）
    if (typeof fileData === "string" && /^(https?:)?\/\//i.test(fileData)) {
      // 对于外部图片URL，直接使用a标签下载，避免CORS问题
      const a = document.createElement("a");
      a.href = fileData;
      a.download = filename;
      
      // 对于移动端，需要设置target="_blank"
      if (isMobile) {
        a.target = "_blank";
      }
      
      const evt = new MouseEvent("click", { bubbles: true, cancelable: true, view: window });
      document.body.appendChild(a);
      a.dispatchEvent(evt);
      document.body.removeChild(a);
      
      // 移动设备提示用户手动保存
      if (isMobile) {
        setTimeout(() => {
          alert('图片已准备好，请长按图片并选择"保存图片"到相册');
        }, 500);
      }
      
      return { success: true };
    }
    
    // 非外部图片URL的常规处理
    const mime = options?.mimeType ?? guessMimeType(filename, options?.extension);
    const blob = await toBlob(fileData, mime);
    
    // 移动设备特殊处理
    if (isMobile) {
      // 尝试使用现代的File System Access API（Chrome 86+，Edge 86+，iOS 15+）
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          const file = new File([blob], filename, { type: mime });
          const handle = await window.showSaveFilePicker({
            suggestedName: filename,
            types: [{ description: 'Images', accept: { [mime]: ['.png', '.jpg', '.jpeg'] } }]
          });
          const writable = await handle.createWritable();
          await writable.write(file);
          await writable.close();
          return { success: true };
        } catch (err) {
          console.log('File System Access API failed, using fallback:', err);
        }
      }
      
      // iOS平台特殊处理
      if (isIOS) {
        // Safari浏览器使用特殊的保存方式
        if (isSafari) {
          // 创建一个临时的canvas元素
          const canvas = document.createElement('canvas');
          const img = new Image();
          img.crossOrigin = 'anonymous';
          
          await new Promise<void>((resolve, reject) => {
            img.onload = () => {
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.drawImage(img, 0, 0);
                resolve();
              } else {
                reject(new Error('Failed to get canvas context'));
              }
            };
            img.onerror = (e) => reject(new Error('Image load failed'));
            // 对于iOS Safari，直接使用Blob URL可能会有问题，尝试转换为data URL
            img.src = typeof fileData === 'string' ? fileData : URL.createObjectURL(blob);
          });
          
          // 将canvas转换为data URL
          const dataURL = canvas.toDataURL(mime);
          
          // 创建一个临时的a标签
          const a = document.createElement('a');
          a.href = dataURL;
          a.download = filename;
          a.style.display = 'none';
          
          // 在iOS Safari中，需要将a标签添加到body中才能触发下载
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          
          // 提示用户手动保存
          setTimeout(() => {
            alert('图片已准备好，请长按图片并选择"保存图片"到相册');
          }, 500);
          
          return { success: true };
        }
      }
      
      // Android平台处理
      if (isAndroid) {
        // 尝试使用saveAs函数
        try {
          saveAs(blob, filename);
          return { success: true };
        } catch (err) {
          console.log('saveAs failed on Android, using a tag:', err);
        }
      }
    }
    
    // 默认使用saveAs函数
    try {
      saveAs(blob, filename);
      return { success: true };
    } catch (err) {
      console.log('saveAs failed, using fallback:', err);
    }
    
    // Fallback: 使用a标签下载
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      const url = await toObjectUrl(fileData);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      
      // 对于移动端，需要设置target="_blank"
      if (isMobile) {
        a.target = "_blank";
      }
      
      const evt = new MouseEvent("click", { bubbles: true, cancelable: true, view: window });
      document.body.appendChild(a);
      a.dispatchEvent(evt);
      document.body.removeChild(a);
      
      if (!url.startsWith("data:")) {
        URL.revokeObjectURL(url);
      }
      
      // 移动设备提示用户手动保存
      if (isMobile) {
        setTimeout(() => {
          alert('图片已准备好，请长按图片并选择"保存图片"到相册');
        }, 500);
      }
      
      return { success: true };
    }
    
    throw new Error("No suitable download method found");
  } catch (error) {
    // 微信浏览器特殊处理
    if (error instanceof Error && error.message === "WechatBrowser") {
      throw new Error("请点击右上角分享图标，选择'保存图片'到相册");
    }
    
    return { success: false, error };
  }
}

function guessMimeType(filename: string, extOverride?: string): string {
  const ext = (extOverride || filename.split(".").pop() || "").toLowerCase();
  switch (ext) {
    case "png": return "image/png";
    case "jpg":
    case "jpeg": return "image/jpeg";
    case "webp": return "image/webp";
    case "gif": return "image/gif";
    case "svg": return "image/svg+xml";
    case "pdf": return "application/pdf";
    case "txt": return "text/plain";
    case "json": return "application/json";
    default: return "application/octet-stream";
  }
}

async function toBlob(data: Blob | string | ArrayBuffer | Uint8Array, mime?: string): Promise<Blob> {
  if (data instanceof Blob) return data;
  if (typeof data === "string") {
    if (data.startsWith("data:")) return dataURLtoBlob(data);
    // 移除外部URL的直接fetch处理，避免CORS错误（外部URL应在downloadFile中提前处理）
    const binary = atob(data); const len = binary.length; const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes.buffer], { type: mime });
  }
  if (data instanceof ArrayBuffer) return new Blob([data], { type: mime });
  if (data instanceof Uint8Array) return new Blob([data], { type: mime });
  throw new Error("Unsupported data type for toBlob");
}

async function toObjectUrl(data: Blob | string | ArrayBuffer | Uint8Array): Promise<string> {
  if (typeof data === "string" && data.startsWith("data:")) return data;
  const blob = await toBlob(data);
  return URL.createObjectURL(blob);
}

function dataURLtoBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/data:(.*);base64/);
  const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
  const binary = atob(base64); const len = binary.length; const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes.buffer], { type: mime });
}

export default downloadFile;