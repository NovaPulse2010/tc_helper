import { showConfirmDialog, DialogOptions } from 'vant';

export const confirmDialog = (options: DialogOptions | string) => {
  // 如果传入的是字符串，将其作为message
  const dialogOptions: DialogOptions = typeof options === 'string' 
    ? { message: options } 
    : options;

  // 自动检测message是否包含HTML标签，如果包含则启用HTML解析
  const hasHtmlTags = typeof dialogOptions.message === 'string' && /<[a-z][\s\S]*>/i.test(dialogOptions.message);

  return showConfirmDialog({
    title: dialogOptions.title || '',
    message: dialogOptions.message || '',
    showCancelButton: dialogOptions.showCancelButton !== false,
    confirmButtonText: dialogOptions.confirmButtonText || '确认',
    cancelButtonText: dialogOptions.cancelButtonText || '取消',
    confirmButtonColor: '#DC3223',
    allowHtml: true
  }).then(() => {
    // 用户点击确认时的处理，默认返回true
    return true;
  }).catch(() => {
    // 用户点击取消时的处理，默认返回false
    return false;
  });
};