import { WalletOptionDto } from '#lib/souvenir/adapter/gateway/dto/walletOptionDto.ts';
import { WalletSessionDto } from '#lib/souvenir/adapter/gateway/dto/walletSessionDto.ts';
import type {
	WalletProviderService,
	WalletProviderSessionEvents,
} from '#lib/souvenir/adapter/port/walletProviderService.ts';
import type { WalletDiscoveryHandle } from '#lib/souvenir/application/port/walletGateway.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import {
	hasProviderErrorCode,
	isEip1193Provider,
	isEip6963ProviderInfo,
	parseChainId,
	toChainIdHex,
} from '#lib/souvenir/framework/web3/eip1193.ts';
import type {
	DiscoveredWalletEntry,
	WalletSessionRegistry,
} from '#lib/souvenir/framework/web3/walletSessionRegistry.ts';
import { Strings } from '#lib/strings.ts';

const FALLBACK_WALLET_ID = 'injected-fallback';

export class BrowserWalletServiceImpl implements WalletProviderService {
	constructor(private readonly sessionRegistry: WalletSessionRegistry) {}

	subscribeDiscovery(
		onChange: (wallets: readonly WalletOptionDto[]) => void
	): WalletDiscoveryHandle {
		if (typeof window === 'undefined') {
			return {
				refresh: () => {},
				unsubscribe: () => {},
			};
		}

		const eip6963Entries = new Map<string, DiscoveredWalletEntry>();

		const emit = () => {
			if (eip6963Entries.size > 0) {
				const entries = Array.from(eip6963Entries.values());
				this.sessionRegistry.replaceDiscovered(entries);
				onChange(entries.map((entry) => entry.dto));
				return;
			}

			const fallbackProvider = (window as { ethereum?: unknown }).ethereum;
			if (isEip1193Provider(fallbackProvider)) {
				const entry: DiscoveredWalletEntry = {
					dto: new WalletOptionDto({
						id: FALLBACK_WALLET_ID,
						name: Strings.SOUVENIR_BROWSER_WALLET,
						iconUri: '',
						rdns: 'injected.fallback',
					}),
					provider: fallbackProvider,
				};
				this.sessionRegistry.replaceDiscovered([entry]);
				onChange([entry.dto]);
				return;
			}

			this.sessionRegistry.replaceDiscovered([]);
			onChange([]);
		};

		const handleAnnounce = (event: Event) => {
			const detail = (event as CustomEvent<unknown>).detail;
			if (typeof detail !== 'object' || detail === null) {
				return;
			}
			const { info, provider } = detail as { info?: unknown; provider?: unknown };
			if (!isEip6963ProviderInfo(info) || !isEip1193Provider(provider)) {
				return;
			}

			eip6963Entries.set(info.uuid, {
				dto: new WalletOptionDto({
					id: info.uuid,
					name: info.name,
					iconUri: info.icon,
					rdns: info.rdns,
				}),
				provider,
			});
			emit();
		};

		const refresh = () => {
			window.dispatchEvent(new Event('eip6963:requestProvider'));
			emit();
		};

		window.addEventListener('eip6963:announceProvider', handleAnnounce);
		refresh();

		return {
			refresh,
			unsubscribe: () => {
				window.removeEventListener('eip6963:announceProvider', handleAnnounce);
			},
		};
	}

	async connect(walletId: string): Promise<WalletSessionDto> {
		const entry = this.sessionRegistry.getDiscovered(walletId);
		if (!entry) {
			throw new SouvenirError(SouvenirErrorCode.NoWalletAvailable);
		}

		try {
			const accounts = (await entry.provider.request({ method: 'eth_requestAccounts' })) as unknown;
			if (!Array.isArray(accounts) || typeof accounts[0] !== 'string') {
				throw new SouvenirError(SouvenirErrorCode.Unexpected, 'No account returned by wallet');
			}

			const rawChainId = await entry.provider.request({ method: 'eth_chainId' });
			this.sessionRegistry.setActive(entry);

			return new WalletSessionDto({
				wallet: entry.dto,
				address: accounts[0] as HexAddress,
				chainId: parseChainId(rawChainId),
			});
		} catch (error) {
			if (error instanceof SouvenirError) {
				throw error;
			}
			if (hasProviderErrorCode(error, 4001)) {
				throw new SouvenirError(SouvenirErrorCode.UserRejected, undefined, { cause: error });
			}
			throw new SouvenirError(SouvenirErrorCode.Unexpected, undefined, { cause: error });
		}
	}

	disconnect(): void {
		this.sessionRegistry.setActive(null);
	}

	async switchChain(targetChainId: number): Promise<WalletSessionDto> {
		const active = this.sessionRegistry.getActive();
		if (!active) {
			throw new SouvenirError(SouvenirErrorCode.WalletNotConnected);
		}

		try {
			await active.provider.request({
				method: 'wallet_switchEthereumChain',
				params: [{ chainId: toChainIdHex(targetChainId) }],
			});

			const [accounts, rawChainId] = (await Promise.all([
				active.provider.request({ method: 'eth_accounts' }),
				active.provider.request({ method: 'eth_chainId' }),
			])) as [unknown, unknown];

			if (!Array.isArray(accounts) || typeof accounts[0] !== 'string') {
				throw new SouvenirError(SouvenirErrorCode.WalletNotConnected);
			}

			return new WalletSessionDto({
				wallet: active.dto,
				address: accounts[0] as HexAddress,
				chainId: parseChainId(rawChainId),
			});
		} catch (error) {
			if (error instanceof SouvenirError) {
				throw error;
			}
			if (hasProviderErrorCode(error, 4001)) {
				throw new SouvenirError(SouvenirErrorCode.UserRejected, undefined, { cause: error });
			}
			throw new SouvenirError(SouvenirErrorCode.Unexpected, undefined, { cause: error });
		}
	}

	subscribeSessionEvents(events: WalletProviderSessionEvents): () => void {
		const active = this.sessionRegistry.getActive();
		if (!active) {
			return () => {};
		}

		const handleAccountsChanged = (accounts: unknown) => {
			if (!Array.isArray(accounts) || typeof accounts[0] !== 'string') {
				events.onAccountChanged(null);
				return;
			}
			events.onAccountChanged(accounts[0] as HexAddress);
		};

		const handleChainChanged = (rawChainId: unknown) => {
			events.onChainChanged(parseChainId(rawChainId));
		};

		active.provider.on?.('accountsChanged', handleAccountsChanged);
		active.provider.on?.('chainChanged', handleChainChanged);

		return () => {
			active.provider.removeListener?.('accountsChanged', handleAccountsChanged);
			active.provider.removeListener?.('chainChanged', handleChainChanged);
		};
	}
}
