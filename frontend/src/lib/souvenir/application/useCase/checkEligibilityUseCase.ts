import type { SouvenirContractRepository } from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';
import type { SouvenirEligibility } from '#lib/souvenir/domain/entity/souvenirEligibility.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';

export class CheckEligibilityUseCase {
	constructor(
		private readonly souvenirContractRepository: SouvenirContractRepository,
		private readonly contractSpec: SouvenirContractSpec
	) {}

	async execute(connection: WalletConnection): Promise<SouvenirEligibility> {
		if (!connection.isOnChain(this.contractSpec.chainId)) {
			throw new SouvenirError(SouvenirErrorCode.WrongNetwork);
		}
		return this.souvenirContractRepository.getEligibility(connection.address);
	}
}
