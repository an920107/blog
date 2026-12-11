import type { WalletGateway } from '$lib/souvenir/application/port/walletGateway';
import type { WalletConnection } from '$lib/souvenir/domain/entity/walletConnection';

export class ConnectWalletUseCase {
	constructor(private readonly walletGateway: WalletGateway) {}

	async execute(walletId: string): Promise<WalletConnection> {
		return this.walletGateway.connect(walletId);
	}
}
