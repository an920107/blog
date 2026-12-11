import type {
	WalletDiscoveryHandle,
	WalletGateway,
} from '$lib/souvenir/application/port/walletGateway';
import type { WalletOption } from '$lib/souvenir/domain/entity/walletOption';

export class DiscoverWalletsUseCase {
	constructor(private readonly walletGateway: WalletGateway) {}

	execute(onChange: (wallets: readonly WalletOption[]) => void): WalletDiscoveryHandle {
		return this.walletGateway.discoverWallets(onChange);
	}
}
