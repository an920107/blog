import type { SouvenirContractService } from '#lib/souvenir/adapter/port/souvenirContractService.ts';
import type {
	MintProgressObserver,
	SouvenirContractRepository,
} from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { MintReceipt } from '#lib/souvenir/domain/entity/mintReceipt.ts';
import type { SouvenirEligibility } from '#lib/souvenir/domain/entity/souvenirEligibility.ts';
import type { WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export class SouvenirContractRepositoryImpl implements SouvenirContractRepository {
	constructor(private readonly souvenirContractService: SouvenirContractService) {}

	async getEligibility(address: WalletAddress): Promise<SouvenirEligibility> {
		const dto = await this.souvenirContractService.readEligibility(address.value);
		return dto.toEntity();
	}

	async mint(address: WalletAddress, observer?: MintProgressObserver): Promise<MintReceipt> {
		const dto = await this.souvenirContractService.mint(address.value, observer);
		return dto.toEntity();
	}
}
