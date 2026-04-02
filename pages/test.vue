<template>
  <div class="content"></div>
</template>
<script lang="ts" setup>
useHead({
  link: [
    {
      rel: "stylesheet",
      href: "https://tracker.namitiyu.com/public/css/app.0e0f2066.css",
    },
    {
      rel: "stylesheet",
      href: "https://tracker.namitiyu.com/public/css/vendor.04dbfc0a.css",
    },
    {
      rel: "stylesheet",
      href: "https://tracker.namitiyu.com/public/css/manifest.be96c10e.css",
    },
  ],
}); 
import { useWebSocket } from '@vueuse/core'
const ws = ref({}) as any
ws.value = useWebSocket(`wss://s-sdkapi.esptv666.com/ws/v2/mlive/201?match_id=-1`, {
  heartbeat: {
    message: JSON.stringify({
      op_type: 9
    }),
    interval: 10000,
    pongTimeout: 10000,
  },
  onConnected: () => {
    console.log('<======chat连接成功======>')
  },
  onMessage: (ws, event) => {
    console.log(event.data)
    document.querySelector('.content').innerHTML = event.data;
  }
})
</script>