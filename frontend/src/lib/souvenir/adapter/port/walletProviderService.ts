import type { WalletOptionDto } from '$lib/souvenir/adapter/gateway/dto/walletOptionDto';
import type { WalletSessionDto } from '$lib/souvenir/adapter/gateway/dto/walletSessionDto';
import type { WalletDiscoveryHandle } from '$lib/souvenir/application/port/walletGateway';
import type { HexAddress } from '$lib/souvenir/domain/entity/walletAddress';

export interface WalletProviderSessionEvents {
	onAccountChanged(address: HexAddress | null): void;
	onChainChanged(chainId: number): void;
}

export interface WalletProviderService {
	subscribeDiscovery(
		onChange: (wallets: readonly WalletOptionDto[]) => void
	): WalletDiscoveryHandle;
	connect(walletId: string): Promise<WalletSessionDto>;
	disconnect(): void;
	switchChain(targetChainId: number): Promise<WalletSessionDto>;
	subscribeSessionEvents(events: WalletProviderSessionEvents): () => void;
}
