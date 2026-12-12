import type { WalletGateway } from '#lib/souvenir/application/port/walletGateway.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';

export class SwitchNetworkUseCase {
	constructor(
		private readonly walletGateway: WalletGateway,
		private readonly contractSpec: SouvenirContractSpec
	) {}

	async execute(): Promise<WalletConnection> {
		return this.walletGateway.switchNetwork(this.contractSpec.chainId);
	}
}
