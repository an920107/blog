import type { WalletOptionDto } from '#lib/souvenir/adapter/gateway/dto/walletOptionDto.ts';
import type { Eip1193Provider } from '#lib/souvenir/framework/web3/eip1193.ts';

export interface DiscoveredWalletEntry {
	dto: WalletOptionDto;
	provider: Eip1193Provider;
}

export class WalletSessionRegistry {
	private readonly discovered = new Map<string, DiscoveredWalletEntry>();
	private active: DiscoveredWalletEntry | null = null;

	replaceDiscovered(entries: readonly DiscoveredWalletEntry[]): void {
		this.discovered.clear();
		for (const entry of entries) {
			this.discovered.set(entry.dto.id, entry);
		}
	}

	getDiscovered(walletId: string): DiscoveredWalletEntry | null {
		return this.discovered.get(walletId) ?? null;
	}

	setActive(entry: DiscoveredWalletEntry | null): void {
		this.active = entry;
	}

	getActive(): DiscoveredWalletEntry | null {
		return this.active;
	}
}
