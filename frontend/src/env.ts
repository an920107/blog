import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_APP_BASE_URL: {
		public: true,
		schema: (value) => value ?? 'http://localhost:5173/',
	},
	PUBLIC_API_BASE_URL: {
		public: true,
		schema: (value) => value ?? 'http://localhost:5173/api/',
	},
	PUBLIC_USE_MOCK_API: {
		public: true,
		schema: (value) => value === 'true',
	},
	PUBLIC_ADSENSE_CLIENT_ID: {
		public: true,
		schema: (value) => value ?? '',
	},
	PUBLIC_GA_MEASUREMENT_ID: {
		public: true,
		schema: (value) => value ?? '',
	},
	PUBLIC_SENTRY_DSN: {
		public: true,
		schema: (value) => value ?? '',
	},
});
