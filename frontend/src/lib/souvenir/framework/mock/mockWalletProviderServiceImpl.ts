import { WalletOptionDto } from '#lib/souvenir/adapter/gateway/dto/walletOptionDto.ts';
import { WalletSessionDto } from '#lib/souvenir/adapter/gateway/dto/walletSessionDto.ts';
import type {
	WalletProviderService,
	WalletProviderSessionEvents,
} from '#lib/souvenir/adapter/port/walletProviderService.ts';
import type { WalletDiscoveryHandle } from '#lib/souvenir/application/port/walletGateway.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import type { MockSouvenirScenario } from '#lib/souvenir/framework/mock/mockSouvenirScenario.ts';

function createMockWalletOptions(): readonly WalletOptionDto[] {
	return [
		new WalletOptionDto({
			id: 'mock-rabby',
			name: 'Rabby Wallet (Mock)',
			iconUri: '',
			rdns: 'io.rabby.mock',
		}),
		new WalletOptionDto({
			id: 'mock-metamask',
			name: 'MetaMask (Mock)',
			iconUri: '',
			rdns: 'io.metamask.mock',
		}),
	];
}

const MOCK_ADDRESS: HexAddress = '0x1234567890abcdef1234567890abcdef12345678';

/**
 * In-memory wallet provider for `USE_MOCK_API` development previews, avoiding
 * browser extension or RPC dependencies while exercising the full store flow.
 */
export class MockWalletProviderServiceImpl implements WalletProviderService {
	private activeWallet: WalletOptionDto | null = null;
	private readonly availableWallets = createMockWalletOptions();
	private readonly discoveryListeners = new Set<(wallets: readonly WalletOptionDto[]) => void>();
	private readonly sessionListeners = new Set<WalletProviderSessionEvents>();

	constructor(private readonly scenario: MockSouvenirScenario) {}

	subscribeDiscovery(
		onChange: (wallets: readonly WalletOptionDto[]) => void
	): WalletDiscoveryHandle {
		this.discoveryListeners.add(onChange);
		onChange(this.currentWallets());

		return {
			refresh: () => {
				onChange(this.currentWallets());
			},
			unsubscribe: () => {
				this.discoveryListeners.delete(onChange);
			},
		};
	}

	async connect(walletId: string): Promise<WalletSessionDto> {
		await this.waitDelay();

		const availableWallets = this.currentWallets();
		const targetWallet = availableWallets.find((wallet) => wallet.id === walletId);
		if (!targetWallet) {
			throw new SouvenirError(SouvenirErrorCode.NoWalletAvailable);
		}

		this.activeWallet = targetWallet;
		return new WalletSessionDto({
			wallet: targetWallet,
			address: MOCK_ADDRESS,
			chainId: this.scenario.chainId,
		});
	}

	disconnect(): void {
		this.activeWallet = null;
	}

	async switchChain(targetChainId: number): Promise<WalletSessionDto> {
		await this.waitDelay();

		if (!this.activeWallet) {
			throw new SouvenirError(SouvenirErrorCode.WalletNotConnected);
		}

		this.scenario.chainId = targetChainId;
		for (const listener of this.sessionListeners) {
			listener.onChainChanged(targetChainId);
		}

		return new WalletSessionDto({
			wallet: this.activeWallet,
			address: MOCK_ADDRESS,
			chainId: targetChainId,
		});
	}

	subscribeSessionEvents(events: WalletProviderSessionEvents): () => void {
		this.sessionListeners.add(events);
		return () => {
			this.sessionListeners.delete(events);
		};
	}

	private currentWallets(): readonly WalletOptionDto[] {
		return this.scenario.walletMode === 'empty' ? [] : this.availableWallets;
	}

	private waitDelay(): Promise<void> {
		if (this.scenario.actionDelayMs <= 0) {
			return Promise.resolve();
		}
		return new Promise((resolve) => setTimeout(resolve, this.scenario.actionDelayMs));
	}
}
