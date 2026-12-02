import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  sassOptions: {
    // Bootstrap 5.3 korzysta jeszcze z @import i starszych funkcji Sass.
    silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Jeden URL: przeglądarka zawsze rozmawia z Next.js, a /api/* trafia do Symfony
  // (ciasteczko JWT same-origin, bez CORS). W Dockerze backend to http://php:8000.
  async rewrites() {
    const backend = process.env.BACKEND_INTERNAL_URL ?? 'http://localhost:8000';
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
};

export default nextConfig;
