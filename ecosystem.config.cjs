module.exports = {
  apps: [
    {
      name: "aigc-portfolio",
      script: "./server.mjs",
      cwd: __dirname,
      env: {
        HOST: "0.0.0.0",
        PORT: 3000,
        NODE_ENV: "production",
      },
    },
  ],
}
