import type { MintReceipt } from '$lib/souvenir/domain/entity/mintReceipt';
import type { SouvenirEligibility } from '$lib/souvenir/domain/entity/souvenirEligibility';
import type { HexAddress, WalletAddress } from '$lib/souvenir/domain/entity/walletAddress';

export interface MintProgressObserver {
	onConfirmingWallet?(): void;
	onTransactionSubmitted?(txHash: HexAddress): void;
}

export interface SouvenirContractRepository {
	getEligibility(address: WalletAddress): Promise<SouvenirEligibility>;
	mint(address: WalletAddress, observer?: MintProgressObserver): Promise<MintReceipt>;
}
