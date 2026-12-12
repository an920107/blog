import type { WalletProviderService } from '#lib/souvenir/adapter/port/walletProviderService.ts';
import type {
	WalletDiscoveryHandle,
	WalletGateway,
	WalletSessionHandlers,
} from '#lib/souvenir/application/port/walletGateway.ts';
import { WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';
import type { WalletOption } from '#lib/souvenir/domain/entity/walletOption.ts';

export class WalletGatewayImpl implements WalletGateway {
	constructor(private readonly walletProviderService: WalletProviderService) {}

	discoverWallets(onChange: (wallets: readonly WalletOption[]) => void): WalletDiscoveryHandle {
		return this.walletProviderService.subscribeDiscovery((dtos) => {
			onChange(dtos.map((dto) => dto.toEntity()));
		});
	}

	async connect(walletId: string): Promise<WalletConnection> {
		const sessionDto = await this.walletProviderService.connect(walletId);
		return sessionDto.toEntity();
	}

	disconnect(): void {
		this.walletProviderService.disconnect();
	}

	async switchNetwork(targetChainId: number): Promise<WalletConnection> {
		const sessionDto = await this.walletProviderService.switchChain(targetChainId);
		return sessionDto.toEntity();
	}

	observeSession(handlers: WalletSessionHandlers): () => void {
		return this.walletProviderService.subscribeSessionEvents({
			onAccountChanged: (address) => {
				handlers.onAccountChanged(address ? new WalletAddress(address) : null);
			},
			onChainChanged: (chainId) => {
				handlers.onChainChanged(chainId);
			},
		});
	}
}
