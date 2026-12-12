import { get } from 'svelte/store';

import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';
import { WalletConnectionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletConnectionViewModel.ts';
import type { ConnectWalletUseCase } from '#lib/souvenir/application/useCase/connectWalletUseCase.ts';
import type { DisconnectWalletUseCase } from '#lib/souvenir/application/useCase/disconnectWalletUseCase.ts';
import type { ObserveWalletSessionUseCase } from '#lib/souvenir/application/useCase/observeWalletSessionUseCase.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';

export class WalletConnectedStore extends BaseActionStore<WalletConnectionViewModel, string> {
	private unsubscribeSession: (() => void) | null = null;

	constructor(
		private readonly connectWalletUseCase: ConnectWalletUseCase,
		private readonly disconnectWalletUseCase: DisconnectWalletUseCase,
		private readonly observeWalletSessionUseCase: ObserveWalletSessionUseCase,
		private readonly contractSpec: SouvenirContractSpec
	) {
		super();
	}

	disconnect(): void {
		this.dispose();
		this.disconnectWalletUseCase.execute();
		this.reset();
	}

	dispose(): void {
		this.unsubscribeSession?.();
		this.unsubscribeSession = null;
	}

	protected async execute(walletId: string): Promise<WalletConnectionViewModel> {
		this.dispose();
		const connection = await this.connectWalletUseCase.execute(walletId);
		this.attachSessionObserver();

		return WalletConnectionViewModel.fromEntity(connection, this.contractSpec.chainId);
	}

	private attachSessionObserver(): void {
		this.unsubscribeSession = this.observeWalletSessionUseCase.execute({
			onAccountChanged: (address) => {
				if (address === null) {
					this.disconnect();
					return;
				}
				const current = get(this).data;
				if (!current) {
					return;
				}
				this.setData(
					WalletConnectionViewModel.fromEntity(
						current.toEntity().withAddress(address),
						this.contractSpec.chainId
					)
				);
			},
			onChainChanged: (chainId) => {
				const current = get(this).data;
				if (!current) {
					return;
				}
				this.setData(
					WalletConnectionViewModel.fromEntity(
						current.toEntity().withChainId(chainId),
						this.contractSpec.chainId
					)
				);
			},
		});
	}
}
