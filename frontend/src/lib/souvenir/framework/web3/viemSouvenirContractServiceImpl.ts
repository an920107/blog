import type { MintReceiptDto } from '#lib/souvenir/adapter/gateway/dto/mintReceiptDto.ts';
import type { SouvenirEligibilityDto } from '#lib/souvenir/adapter/gateway/dto/souvenirEligibilityDto.ts';
import type { SouvenirContractService } from '#lib/souvenir/adapter/port/souvenirContractService.ts';
import type { MintProgressObserver } from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import type { WalletSessionRegistry } from '#lib/souvenir/framework/web3/walletSessionRegistry.ts';

export class ViemSouvenirContractServiceImpl implements SouvenirContractService {
	constructor(
		private readonly sessionRegistry: WalletSessionRegistry,
		private readonly contractSpec: SouvenirContractSpec
	) {}

	private getActiveProvider() {
		const active = this.sessionRegistry.getActive();
		if (!active) {
			throw new SouvenirError(SouvenirErrorCode.WalletNotConnected);
		}
		return active.provider;
	}

	async readEligibility(address: HexAddress): Promise<SouvenirEligibilityDto> {
		const provider = this.getActiveProvider();
		const { readEligibilityWithViem } =
			await import('#lib/souvenir/framework/web3/viemSouvenirClient.ts');
		return readEligibilityWithViem(provider, this.contractSpec, address);
	}

	async mint(address: HexAddress, observer?: MintProgressObserver): Promise<MintReceiptDto> {
		const provider = this.getActiveProvider();
		const { mintWithViem } = await import('#lib/souvenir/framework/web3/viemSouvenirClient.ts');
		return mintWithViem(provider, this.contractSpec, address, observer);
	}
}
