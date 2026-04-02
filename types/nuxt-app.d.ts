// types/nuxt-app.d.ts
declare module '#app' {
  interface NuxtApp {
    $handleUserInfoExpired: () => void;
  }
}

export {};