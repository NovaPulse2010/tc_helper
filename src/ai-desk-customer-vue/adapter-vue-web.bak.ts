import * as Vue from 'vue';
import { TUIGlobal } from '@tencentcloud/universal-api';

let vueVersion: number;
let framework = 'vue2';
let createVNode = (
  arg1: any,
  arg2: any,
): { component: any; props: any; data: any } => {
  return {} as { component: any; props: any; data: any };
};
let render = (arg1: any, arg2: any) => {
  return;
};

try {
  // 检查 Vue 3 的特征
  if (Vue?.createApp || Vue?.createVNode) {
    // Vue 3.x
    vueVersion = 3;
    framework = 'vue3';
    createVNode = Vue?.createVNode || createVNode;
    render = Vue?.render || render;
    TUIGlobal.Vue = Vue;
  } else if (Vue?.version?.startsWith('2.7.')) {
    // Vue 2.7.x+
    vueVersion = 2.7;
    TUIGlobal.Vue = Vue;
  } else if (Vue?.version?.startsWith('2.')) {
    // Vue 2.x
    vueVersion = 2;
    TUIGlobal.Vue = Vue;
  } else {
    // 默认使用 Vue 3
    vueVersion = 3;
    framework = 'vue3';
    createVNode = Vue?.createVNode || createVNode;
    render = Vue?.render || render;
    TUIGlobal.Vue = Vue;
  }
} catch (error: any) {
  // 错误情况下默认使用 Vue 3
  vueVersion = 3;
  framework = 'vue3';
  createVNode = Vue?.createVNode || createVNode;
  render = Vue?.render || render;
  TUIGlobal.Vue = Vue;
}
console.warn(`[adapter-vue]: vue version is ${vueVersion}`);
export { vueVersion, framework, render, createVNode, Vue };