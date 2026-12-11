export interface Eip1193Provider {
	request: (args: {
		method: string;
		params?: readonly unknown[] | Record<string, unknown>;
	}) => Promise<unknown>;
	on?: (event: string, listener: (...args: unknown[]) => void) => void;
	removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

export interface Eip6963ProviderInfo {
	uuid: string;
	name: string;
	icon: string;
	rdns: string;
}

export function isEip1193Provider(value: unknown): value is Eip1193Provider {
	return (
		typeof value === 'object' &&
		value !== null &&
		typeof (value as { request?: unknown }).request === 'function'
	);
}

export function isEip6963ProviderInfo(value: unknown): value is Eip6963ProviderInfo {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const record = value as Record<string, unknown>;
	return (
		typeof record.uuid === 'string' &&
		record.uuid.length > 0 &&
		typeof record.name === 'string' &&
		record.name.length > 0 &&
		typeof record.icon === 'string' &&
		typeof record.rdns === 'string'
	);
}

export function parseChainId(rawChainId: unknown): number {
	if (typeof rawChainId === 'number' && Number.isFinite(rawChainId)) {
		return rawChainId;
	}
	if (typeof rawChainId === 'string') {
		const parsed = rawChainId.startsWith('0x')
			? Number.parseInt(rawChainId, 16)
			: Number.parseInt(rawChainId, 10);
		if (Number.isFinite(parsed)) {
			return parsed;
		}
	}
	return 0;
}

export function toChainIdHex(chainId: number): string {
	return `0x${chainId.toString(16)}`;
}

export function hasProviderErrorCode(error: unknown, code: number): boolean {
	return (
		typeof error === 'object' &&
		error !== null &&
		'code' in error &&
		(error as { code?: unknown }).code === code
	);
}
