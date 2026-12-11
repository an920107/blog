import type { MintReceiptDto } from '$lib/souvenir/adapter/gateway/dto/mintReceiptDto';
import type { SouvenirEligibilityDto } from '$lib/souvenir/adapter/gateway/dto/souvenirEligibilityDto';
import type { MintProgressObserver } from '$lib/souvenir/application/port/souvenirContractRepository';
import type { HexAddress } from '$lib/souvenir/domain/entity/walletAddress';

export interface SouvenirContractService {
	readEligibility(address: HexAddress): Promise<SouvenirEligibilityDto>;
	mint(address: HexAddress, observer?: MintProgressObserver): Promise<MintReceiptDto>;
}
