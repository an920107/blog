import type { MintReceiptDto } from '#lib/souvenir/adapter/gateway/dto/mintReceiptDto.ts';
import type { SouvenirEligibilityDto } from '#lib/souvenir/adapter/gateway/dto/souvenirEligibilityDto.ts';
import type { MintProgressObserver } from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export interface SouvenirContractService {
	readEligibility(address: HexAddress): Promise<SouvenirEligibilityDto>;
	mint(address: HexAddress, observer?: MintProgressObserver): Promise<MintReceiptDto>;
}
