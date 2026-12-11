import type { SouvenirContractService } from '$lib/souvenir/adapter/port/souvenirContractService';
import type {
	MintProgressObserver,
	SouvenirContractRepository,
} from '$lib/souvenir/application/port/souvenirContractRepository';
import type { MintReceipt } from '$lib/souvenir/domain/entity/mintReceipt';
import type { SouvenirEligibility } from '$lib/souvenir/domain/entity/souvenirEligibility';
import type { WalletAddress } from '$lib/souvenir/domain/entity/walletAddress';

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
