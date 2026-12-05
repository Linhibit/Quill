/** @type {import('next').NextConfig} */
const nextConfig = {
  // 纯静态导出：构建产物全部落在 out/，运行时不依赖 Node 服务。
  output: 'export',
  // 静态托管下 /word/xxx 输出为 /word/xxx/index.html，路径最稳。
  trailingSlash: true,
  images: {
    // 静态导出没有图片优化服务。
    unoptimized: true,
  },
};

export default nextConfig;
