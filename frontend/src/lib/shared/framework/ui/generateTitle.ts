import { Strings } from '#lib/strings.ts';

export default function generateTitle(pageTitle?: string): string {
	if (!pageTitle) return Strings.APP_NAME;
	return `${pageTitle} - ${Strings.APP_NAME}`;
}
