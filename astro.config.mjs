import { defineConfig } from 'astro/config';
// Trang một mặt, mọi đường dẫn đều tương đối: chạy được ở GitHub Pages lẫn tên miền riêng.
export default defineConfig({
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always', assetsPrefix: '.' },
  vite: { build: { modulePreload: false } },
});
