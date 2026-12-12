import { type Readable, writable } from 'svelte/store';

import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';
import { MintProgressViewModel } from '#lib/souvenir/adapter/presenter/viewModel/mintProgressViewModel.ts';
import { MintReceiptViewModel } from '#lib/souvenir/adapter/presenter/viewModel/mintReceiptViewModel.ts';
import type { MintSouvenirUseCase } from '#lib/souvenir/application/useCase/mintSouvenirUseCase.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';

export class SouvenirMintedStore extends BaseActionStore<MintReceiptViewModel, WalletConnection> {
	private readonly progressState = writable<MintProgressViewModel>(MintProgressViewModel.idle());

	constructor(private readonly mintSouvenirUseCase: MintSouvenirUseCase) {
		super();
	}

	get progress(): Readable<MintProgressViewModel> {
		return { subscribe: this.progressState.subscribe };
	}

	override reset(data: MintReceiptViewModel | null = null): void {
		this.progressState.set(MintProgressViewModel.idle());
		super.reset(data);
	}

	protected async execute(connection: WalletConnection): Promise<MintReceiptViewModel> {
		this.progressState.set(MintProgressViewModel.simulating());
		try {
			const receipt = await this.mintSouvenirUseCase.execute(connection, {
				onConfirmingWallet: () => this.progressState.set(MintProgressViewModel.confirmingWallet()),
				onTransactionSubmitted: (txHash) =>
					this.progressState.set(MintProgressViewModel.pendingTx(txHash)),
			});

			return MintReceiptViewModel.fromEntity(receipt);
		} finally {
			this.progressState.set(MintProgressViewModel.idle());
		}
	}
}
