import * as VueOrigin from 'vue';
import { vueVersion, framework, render, createVNode, Vue } from './adapter-vue-web';

let vue: any;

if (typeof window !== 'undefined' && !(window as any).uni) {
  vue = { 
    ...VueOrigin,
    vueVersion, 
    framework, 
    render, 
    createVNode 
  };
}

export default vue;