import { dev } from '$app/environment';
import { SouvenirContractRepositoryImpl } from '$lib/souvenir/adapter/gateway/souvenirContractRepositoryImpl';
import { WalletGatewayImpl } from '$lib/souvenir/adapter/gateway/walletGatewayImpl';
import type { SouvenirContractService } from '$lib/souvenir/adapter/port/souvenirContractService';
import type { WalletProviderService } from '$lib/souvenir/adapter/port/walletProviderService';
import { EligibilityCheckedStore } from '$lib/souvenir/adapter/presenter/store/eligibilityCheckedStore';
import { NetworkSwitchedStore } from '$lib/souvenir/adapter/presenter/store/networkSwitchedStore';
import { SouvenirMintedStore } from '$lib/souvenir/adapter/presenter/store/souvenirMintedStore';
import { WalletConnectedStore } from '$lib/souvenir/adapter/presenter/store/walletConnectedStore';
import { WalletsDiscoveredStore } from '$lib/souvenir/adapter/presenter/store/walletsDiscoveredStore';
import { SouvenirContractInfoViewModel } from '$lib/souvenir/adapter/presenter/viewModel/souvenirContractInfoViewModel';
import type { SouvenirContractRepository } from '$lib/souvenir/application/port/souvenirContractRepository';
import type { WalletGateway } from '$lib/souvenir/application/port/walletGateway';
import { CheckEligibilityUseCase } from '$lib/souvenir/application/useCase/checkEligibilityUseCase';
import { ConnectWalletUseCase } from '$lib/souvenir/application/useCase/connectWalletUseCase';
import { DisconnectWalletUseCase } from '$lib/souvenir/application/useCase/disconnectWalletUseCase';
import { DiscoverWalletsUseCase } from '$lib/souvenir/application/useCase/discoverWalletsUseCase';
import { MintSouvenirUseCase } from '$lib/souvenir/application/useCase/mintSouvenirUseCase';
import { ObserveWalletSessionUseCase } from '$lib/souvenir/application/useCase/observeWalletSessionUseCase';
import { SwitchNetworkUseCase } from '$lib/souvenir/application/useCase/switchNetworkUseCase';
import { SouvenirContractSpec } from '$lib/souvenir/domain/entity/souvenirContractSpec';
import { MockSouvenirContractServiceImpl } from '$lib/souvenir/framework/mock/mockSouvenirContractServiceImpl';
import { MockSouvenirScenario } from '$lib/souvenir/framework/mock/mockSouvenirScenario';
import { MockWalletProviderServiceImpl } from '$lib/souvenir/framework/mock/mockWalletProviderServiceImpl';
import { BrowserWalletServiceImpl } from '$lib/souvenir/framework/web3/browserWalletServiceImpl';
import { ViemSouvenirContractServiceImpl } from '$lib/souvenir/framework/web3/viemSouvenirContractServiceImpl';
import { WalletSessionRegistry } from '$lib/souvenir/framework/web3/walletSessionRegistry';

export function createSouvenirModule(options?: { useMock?: boolean }) {
	const useMock = dev && Boolean(options?.useMock);
	const contractSpec = SouvenirContractSpec.MAINNET;
	const mockScenario = useMock ? new MockSouvenirScenario() : null;

	let walletProviderService: WalletProviderService;
	let souvenirContractService: SouvenirContractService;

	if (mockScenario) {
		walletProviderService = new MockWalletProviderServiceImpl(mockScenario);
		souvenirContractService = new MockSouvenirContractServiceImpl(mockScenario);
	} else {
		const sessionRegistry = new WalletSessionRegistry();
		walletProviderService = new BrowserWalletServiceImpl(sessionRegistry);
		souvenirContractService = new ViemSouvenirContractServiceImpl(sessionRegistry, contractSpec);
	}

	const walletGateway: WalletGateway = new WalletGatewayImpl(walletProviderService);
	const souvenirContractRepository: SouvenirContractRepository = new SouvenirContractRepositoryImpl(
		souvenirContractService
	);

	const discoverWalletsUseCase = new DiscoverWalletsUseCase(walletGateway);
	const connectWalletUseCase = new ConnectWalletUseCase(walletGateway);
	const disconnectWalletUseCase = new DisconnectWalletUseCase(walletGateway);
	const observeWalletSessionUseCase = new ObserveWalletSessionUseCase(walletGateway);
	const switchNetworkUseCase = new SwitchNetworkUseCase(walletGateway, contractSpec);
	const checkEligibilityUseCase = new CheckEligibilityUseCase(
		souvenirContractRepository,
		contractSpec
	);
	const mintSouvenirUseCase = new MintSouvenirUseCase(souvenirContractRepository, contractSpec);

	const contractInfo = SouvenirContractInfoViewModel.fromSpec(contractSpec);

	return {
		createWalletsDiscoveredStore: () => new WalletsDiscoveredStore(discoverWalletsUseCase),
		createWalletConnectedStore: () =>
			new WalletConnectedStore(
				connectWalletUseCase,
				disconnectWalletUseCase,
				observeWalletSessionUseCase,
				contractSpec
			),
		createNetworkSwitchedStore: () => new NetworkSwitchedStore(switchNetworkUseCase, contractSpec),
		createEligibilityCheckedStore: () => new EligibilityCheckedStore(checkEligibilityUseCase),
		createSouvenirMintedStore: () => new SouvenirMintedStore(mintSouvenirUseCase),
		getContractInfo: () => contractInfo,
		getMockScenario: () => mockScenario,
	};
}

export type SouvenirModule = ReturnType<typeof createSouvenirModule>;
