import { Links } from '#lib/links.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export type MintProgressStage = 'idle' | 'simulating' | 'confirming-wallet' | 'pending-tx';

export class MintProgressViewModel {
	readonly stage: MintProgressStage;
	readonly pendingTxUrl: URL | null;

	private constructor(props: { stage: MintProgressStage; pendingTxUrl: URL | null }) {
		this.stage = props.stage;
		this.pendingTxUrl = props.pendingTxUrl;
	}

	static idle(): MintProgressViewModel {
		return new MintProgressViewModel({ stage: 'idle', pendingTxUrl: null });
	}

	static simulating(): MintProgressViewModel {
		return new MintProgressViewModel({ stage: 'simulating', pendingTxUrl: null });
	}

	static confirmingWallet(): MintProgressViewModel {
		return new MintProgressViewModel({ stage: 'confirming-wallet', pendingTxUrl: null });
	}

	static pendingTx(txHash: HexAddress): MintProgressViewModel {
		return new MintProgressViewModel({
			stage: 'pending-tx',
			pendingTxUrl: Links.ETHERSCAN_TX(txHash),
		});
	}
}
