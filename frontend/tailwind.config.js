/** @type {import('tailwindcss').Config} */
module.exports = {
	theme: {
		extend: {
			typography: () => ({
				gray: {
					css: {
						'--tw-prose-body': 'var(--foreground)',
						'--tw-prose-headings': 'var(--heading)',
						'--tw-prose-lead': 'var(--muted-foreground)',
						'--tw-prose-links': 'var(--heading)',
						'--tw-prose-bold': 'var(--heading)',
						'--tw-prose-counters': 'var(--muted-foreground)',
						'--tw-prose-bullets': 'var(--border-strong)',
						'--tw-prose-hr': 'var(--border)',
						'--tw-prose-quotes': 'var(--heading)',
						'--tw-prose-quote-borders': 'var(--border)',
						'--tw-prose-captions': 'var(--muted-foreground)',
						'--tw-prose-kbd': 'var(--heading)',
						'--tw-prose-code': 'var(--heading)',
						'--tw-prose-pre-code': 'var(--terminal-foreground)',
						'--tw-prose-pre-bg': '#22272e',
						'--tw-prose-th-borders': 'var(--border-strong)',
						'--tw-prose-td-borders': 'var(--border)',
					},
				},
			}),
		},
	},
};
