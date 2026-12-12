import type { WalletGateway } from '#lib/souvenir/application/port/walletGateway.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';

export class ConnectWalletUseCase {
	constructor(private readonly walletGateway: WalletGateway) {}

	async execute(walletId: string): Promise<WalletConnection> {
		return this.walletGateway.connect(walletId);
	}
}
