import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import boundaries from 'eslint-plugin-boundaries'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import { defineConfig, globalIgnores } from 'eslint/config'

const PUBLIC_API = { fileInternalPath: 'index.ts' }

const eslintConfig = defineConfig([
	...nextVitals,
	...nextTs,
	{
		rules: {
			...jsxA11y.flatConfigs.recommended.rules
		}
	},
	{
		files: ['src/**/*.{ts,tsx}'],
		plugins: { boundaries },
		settings: {
			'import/resolver': {
				typescript: { alwaysTryTypes: true, project: './tsconfig.json' }
			},
			'boundaries/legacy-templates': false,
			'boundaries/elements': [
				{ type: 'app', pattern: 'src/app', partialMatch: false },
				{ type: 'feature', pattern: 'src/features/*', capture: ['slice'], partialMatch: false },
				{ type: 'entity', pattern: 'src/entities/*', capture: ['slice'], partialMatch: false },
				{ type: 'shared', pattern: 'src/shared', partialMatch: false }
			]
		},
		rules: {
			'boundaries/dependencies': [
				'error',
				{
					default: 'disallow',
					policies: [
						{
							from: { element: { type: 'app' } },
							allow: {
								to: [
									{ element: { type: ['feature', 'entity'], ...PUBLIC_API } },
									{ element: { type: 'shared' } }
								]
							}
						},
						{
							from: { element: { type: 'feature' } },
							allow: {
								to: [
									{ element: { type: 'entity', ...PUBLIC_API } },
									{ element: { type: 'shared' } }
								]
							}
						},
						{
							from: { element: { type: 'entity' } },
							allow: {
								to: [
									{ element: { type: 'entity', ...PUBLIC_API } },
									{ element: { type: 'shared' } }
								]
							}
						}
					]
				}
			]
		}
	},
	globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts'])
])

export default eslintConfig
