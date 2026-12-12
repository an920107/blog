import { get, type Readable, writable } from 'svelte/store';

import type { ActionStore } from '#lib/shared/adapter/presenter/actionStore.ts';
import { AsyncState } from '#lib/shared/adapter/presenter/asyncState.ts';
import { WalletOptionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletOptionViewModel.ts';
import type { WalletDiscoveryHandle } from '#lib/souvenir/application/port/walletGateway.ts';
import type { DiscoverWalletsUseCase } from '#lib/souvenir/application/useCase/discoverWalletsUseCase.ts';

type WalletsState = AsyncState<readonly WalletOptionViewModel[]>;

export class WalletsDiscoveredStore implements ActionStore<readonly WalletOptionViewModel[]> {
	private readonly state = writable<WalletsState>(
		AsyncState.idle<readonly WalletOptionViewModel[]>([])
	);

	private discoveryHandle: WalletDiscoveryHandle | null = null;

	constructor(private readonly discoverWalletsUseCase: DiscoverWalletsUseCase) {}

	get subscribe(): Readable<WalletsState>['subscribe'] {
		return this.state.subscribe;
	}

	get trigger(): () => Promise<WalletsState> {
		return () => this.discover();
	}

	dispose(): void {
		this.discoveryHandle?.unsubscribe();
		this.discoveryHandle = null;
	}

	private async discover(): Promise<WalletsState> {
		if (!this.discoveryHandle) {
			this.discoveryHandle = this.discoverWalletsUseCase.execute((wallets) => {
				const viewModels = wallets.map((wallet) => WalletOptionViewModel.fromEntity(wallet));
				this.state.set(AsyncState.success(viewModels));
			});
		} else {
			this.discoveryHandle.refresh();
		}

		return get(this.state);
	}
}
