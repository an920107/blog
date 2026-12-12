import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';
import { SouvenirEligibilityViewModel } from '#lib/souvenir/adapter/presenter/viewModel/souvenirEligibilityViewModel.ts';
import type { CheckEligibilityUseCase } from '#lib/souvenir/application/useCase/checkEligibilityUseCase.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';

export class EligibilityCheckedStore extends BaseActionStore<
	SouvenirEligibilityViewModel,
	WalletConnection
> {
	constructor(private readonly checkEligibilityUseCase: CheckEligibilityUseCase) {
		super();
	}

	protected async execute(connection: WalletConnection): Promise<SouvenirEligibilityViewModel> {
		const eligibility = await this.checkEligibilityUseCase.execute(connection);

		return SouvenirEligibilityViewModel.fromEntity(eligibility);
	}
}
