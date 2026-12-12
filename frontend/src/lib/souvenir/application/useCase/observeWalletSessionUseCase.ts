import type {
	WalletGateway,
	WalletSessionHandlers,
} from '#lib/souvenir/application/port/walletGateway.ts';

export class ObserveWalletSessionUseCase {
	constructor(private readonly walletGateway: WalletGateway) {}

	execute(handlers: WalletSessionHandlers): () => void {
		return this.walletGateway.observeSession(handlers);
	}
}
