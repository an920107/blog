import type { MintReceiptDto } from '$lib/souvenir/adapter/gateway/dto/mintReceiptDto';
import type { SouvenirEligibilityDto } from '$lib/souvenir/adapter/gateway/dto/souvenirEligibilityDto';
import type { SouvenirContractService } from '$lib/souvenir/adapter/port/souvenirContractService';
import type { MintProgressObserver } from '$lib/souvenir/application/port/souvenirContractRepository';
import type { SouvenirContractSpec } from '$lib/souvenir/domain/entity/souvenirContractSpec';
import type { HexAddress } from '$lib/souvenir/domain/entity/walletAddress';
import { SouvenirError, SouvenirErrorCode } from '$lib/souvenir/domain/error/souvenirError';
import type { WalletSessionRegistry } from '$lib/souvenir/framework/web3/walletSessionRegistry';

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
			await import('$lib/souvenir/framework/web3/viemSouvenirClient');
		return readEligibilityWithViem(provider, this.contractSpec, address);
	}

	async mint(address: HexAddress, observer?: MintProgressObserver): Promise<MintReceiptDto> {
		const provider = this.getActiveProvider();
		const { mintWithViem } = await import('$lib/souvenir/framework/web3/viemSouvenirClient');
		return mintWithViem(provider, this.contractSpec, address, observer);
	}
}
