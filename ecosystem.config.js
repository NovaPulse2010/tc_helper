module.exports = {
  apps: [
    {
      name: "panda_website",
      exec_mode: "cluster",
      watch: false,
      max_memory_restart: "500M",
      instances: "2",
      script: "./.output/server/index.mjs",
      kill_timeout: 3000,
      ignore_watch: ["node_modules"],
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      env: {
        PORT: 3001,
      },
    },
  ],
};
