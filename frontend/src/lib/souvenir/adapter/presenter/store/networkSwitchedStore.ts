import { BaseActionStore } from '$lib/shared/adapter/presenter/baseActionStore';
import { WalletConnectionViewModel } from '$lib/souvenir/adapter/presenter/viewModel/walletConnectionViewModel';
import type { SwitchNetworkUseCase } from '$lib/souvenir/application/useCase/switchNetworkUseCase';
import type { SouvenirContractSpec } from '$lib/souvenir/domain/entity/souvenirContractSpec';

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
