import path from 'node:path'
import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [
		swc.vite({
			module: { type: 'es6' },
			jsc: {
				parser: { syntax: 'typescript', decorators: true, tsx: true },
				transform: { legacyDecorator: true, decoratorMetadata: true }
			}
		})
	],
	resolve: {
		alias: {
			'@email': path.resolve(import.meta.dirname, 'emails'),
			'@': path.resolve(import.meta.dirname, 'src')
		}
	},
	test: { include: ['src/**/*.spec.ts'] }
})
