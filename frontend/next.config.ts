import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  sassOptions: {
    // Bootstrap 5.3 korzysta jeszcze z @import i starszych funkcji Sass.
    silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
