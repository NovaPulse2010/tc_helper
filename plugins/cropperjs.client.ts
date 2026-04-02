// plugins/cropper.client.js
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';

export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.provide('cropper', Cropper);  // 将 Cropper 提供给全局上下文
  // return {
  //   provide: {
  //     Cropper
  //   }
  // }
});