// /** @type {import('next').NextConfig} /
const nextConfig = {
  output: 'standalone',
  reactStrictMode: false,
  swcMinify: true,
  images: {
    domains: ['sansam2-bucket.s3.ap-northeast-2.amazonaws.com', 'shopping-phinf.pstatic.net', 'images.unsplash.com'],
    formats: ['image/avif', 'image/webp'],
  },

  async rewrites() {
    return [{ source: '/api/:path*', destination: 'http://backend:8083/api/:path*' }];
  },
};

module.exports = nextConfig;
