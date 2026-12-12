import type {
	MintProgressObserver,
	SouvenirContractRepository,
} from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { MintReceipt } from '#lib/souvenir/domain/entity/mintReceipt.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';

export class MintSouvenirUseCase {
	constructor(
		private readonly souvenirContractRepository: SouvenirContractRepository,
		private readonly contractSpec: SouvenirContractSpec
	) {}

	async execute(
		connection: WalletConnection,
		observer?: MintProgressObserver
	): Promise<MintReceipt> {
		if (!connection.isOnChain(this.contractSpec.chainId)) {
			throw new SouvenirError(SouvenirErrorCode.WrongNetwork);
		}
		return this.souvenirContractRepository.mint(connection.address, observer);
	}
}
