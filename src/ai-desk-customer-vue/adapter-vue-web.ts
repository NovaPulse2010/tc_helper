import { createApp, createVNode as vueCreateVNode, render as vueRender, version } from 'vue';
import { TUIGlobal } from '@tencentcloud/universal-api';

// 直接使用 Vue 3，因为 Nuxt 3 只支持 Vue 3
const vueVersion: number = 3;
const framework = 'vue3';
const createVNode = vueCreateVNode;
const render = vueRender;

// 设置 TUIGlobal.Vue（延迟设置，避免循环引用）
if (typeof window !== 'undefined') {
  // 使用 setTimeout 延迟设置，避免模块初始化时的循环引用
  setTimeout(() => {
    import('vue').then((Vue) => {
      TUIGlobal.Vue = Vue;
    });
  }, 0);
}

// 导出 Vue 相关函数，而不是整个 Vue 对象
const Vue = { createApp, createVNode: vueCreateVNode, render: vueRender, version };

export { vueVersion, framework, render, createVNode, Vue };