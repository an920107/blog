import type { WalletGateway } from '#lib/souvenir/application/port/walletGateway.ts';

export class DisconnectWalletUseCase {
	constructor(private readonly walletGateway: WalletGateway) {}

	execute(): void {
		this.walletGateway.disconnect();
	}
}
