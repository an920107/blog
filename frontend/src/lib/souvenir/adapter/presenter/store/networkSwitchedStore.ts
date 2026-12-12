import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';
import { WalletConnectionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletConnectionViewModel.ts';
import type { SwitchNetworkUseCase } from '#lib/souvenir/application/useCase/switchNetworkUseCase.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';

export class NetworkSwitchedStore extends BaseActionStore<WalletConnectionViewModel> {
	constructor(
		private readonly switchNetworkUseCase: SwitchNetworkUseCase,
		private readonly contractSpec: SouvenirContractSpec
	) {
		super();
	}

	protected async execute(): Promise<WalletConnectionViewModel> {
		const connection = await this.switchNetworkUseCase.execute();

		return WalletConnectionViewModel.fromEntity(connection, this.contractSpec.chainId);
	}
}
