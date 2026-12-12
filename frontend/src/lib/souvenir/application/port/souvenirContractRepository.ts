import type { MintReceipt } from '#lib/souvenir/domain/entity/mintReceipt.ts';
import type { SouvenirEligibility } from '#lib/souvenir/domain/entity/souvenirEligibility.ts';
import type { HexAddress, WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export interface MintProgressObserver {
	onConfirmingWallet?(): void;
	onTransactionSubmitted?(txHash: HexAddress): void;
}

export interface SouvenirContractRepository {
	getEligibility(address: WalletAddress): Promise<SouvenirEligibility>;
	mint(address: WalletAddress, observer?: MintProgressObserver): Promise<MintReceipt>;
}
