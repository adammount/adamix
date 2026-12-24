import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'node:path'

const withNextIntl = createNextIntlPlugin('./src/shared/i18n/request.ts')

const nextConfig: NextConfig = {
	output: 'standalone',
	outputFileTracingRoot: path.join(__dirname, '../../'),
	reactStrictMode: true,
	reactCompiler: true,
	poweredByHeader: false,
	images: {
		unoptimized: true,
		qualities: [75, 100],
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'picsum.photos'
			},
			{
				protocol: 'https',
				hostname: 'fastly.picsum.photos'
			}
		]
	},
	async rewrites() {
		const serverUrl = process.env.SERVER_URL || 'http://localhost:4200'
		return [
			{
				source: '/uploads/:path*',
				destination: `${serverUrl}/uploads/:path*`
			}
		]
	}
}

export default withNextIntl(nextConfig)
