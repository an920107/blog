import { BaseActionStore } from '$lib/shared/adapter/presenter/baseActionStore';
import { SouvenirEligibilityViewModel } from '$lib/souvenir/adapter/presenter/viewModel/souvenirEligibilityViewModel';
import type { CheckEligibilityUseCase } from '$lib/souvenir/application/useCase/checkEligibilityUseCase';
import type { WalletConnection } from '$lib/souvenir/domain/entity/walletConnection';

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
