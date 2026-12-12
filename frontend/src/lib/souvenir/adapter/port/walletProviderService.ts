import type { WalletOptionDto } from '#lib/souvenir/adapter/gateway/dto/walletOptionDto.ts';
import type { WalletSessionDto } from '#lib/souvenir/adapter/gateway/dto/walletSessionDto.ts';
import type { WalletDiscoveryHandle } from '#lib/souvenir/application/port/walletGateway.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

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
