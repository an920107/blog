import type { WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';
import type { WalletOption } from '#lib/souvenir/domain/entity/walletOption.ts';

export interface WalletDiscoveryHandle {
	refresh(): void;
	unsubscribe(): void;
}

export interface WalletSessionHandlers {
	onAccountChanged(address: WalletAddress | null): void;
	onChainChanged(chainId: number): void;
}

export interface WalletGateway {
	discoverWallets(onChange: (wallets: readonly WalletOption[]) => void): WalletDiscoveryHandle;
	connect(walletId: string): Promise<WalletConnection>;
	disconnect(): void;
	switchNetwork(targetChainId: number): Promise<WalletConnection>;
	observeSession(handlers: WalletSessionHandlers): () => void;
}
