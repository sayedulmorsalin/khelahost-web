import type { MetadataRoute } from 'next';
import { AppConstants } from '@/lib/constants';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = AppConstants.siteUrl;

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/auth', '/wallet', '/my-tournaments', '/rooms/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
