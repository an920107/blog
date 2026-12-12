import { SouvenirContractRepositoryImpl } from '#lib/souvenir/adapter/gateway/souvenirContractRepositoryImpl.ts';
import { WalletGatewayImpl } from '#lib/souvenir/adapter/gateway/walletGatewayImpl.ts';
import type { SouvenirContractService } from '#lib/souvenir/adapter/port/souvenirContractService.ts';
import type { WalletProviderService } from '#lib/souvenir/adapter/port/walletProviderService.ts';
import { EligibilityCheckedStore } from '#lib/souvenir/adapter/presenter/store/eligibilityCheckedStore.ts';
import { NetworkSwitchedStore } from '#lib/souvenir/adapter/presenter/store/networkSwitchedStore.ts';
import { SouvenirMintedStore } from '#lib/souvenir/adapter/presenter/store/souvenirMintedStore.ts';
import { WalletConnectedStore } from '#lib/souvenir/adapter/presenter/store/walletConnectedStore.ts';
import { WalletsDiscoveredStore } from '#lib/souvenir/adapter/presenter/store/walletsDiscoveredStore.ts';
import { SouvenirContractInfoViewModel } from '#lib/souvenir/adapter/presenter/viewModel/souvenirContractInfoViewModel.ts';
import type { SouvenirContractRepository } from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { WalletGateway } from '#lib/souvenir/application/port/walletGateway.ts';
import { CheckEligibilityUseCase } from '#lib/souvenir/application/useCase/checkEligibilityUseCase.ts';
import { ConnectWalletUseCase } from '#lib/souvenir/application/useCase/connectWalletUseCase.ts';
import { DisconnectWalletUseCase } from '#lib/souvenir/application/useCase/disconnectWalletUseCase.ts';
import { DiscoverWalletsUseCase } from '#lib/souvenir/application/useCase/discoverWalletsUseCase.ts';
import { MintSouvenirUseCase } from '#lib/souvenir/application/useCase/mintSouvenirUseCase.ts';
import { ObserveWalletSessionUseCase } from '#lib/souvenir/application/useCase/observeWalletSessionUseCase.ts';
import { SwitchNetworkUseCase } from '#lib/souvenir/application/useCase/switchNetworkUseCase.ts';
import { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';
import { MockSouvenirContractServiceImpl } from '#lib/souvenir/framework/mock/mockSouvenirContractServiceImpl.ts';
import { MockSouvenirScenario } from '#lib/souvenir/framework/mock/mockSouvenirScenario.ts';
import { MockWalletProviderServiceImpl } from '#lib/souvenir/framework/mock/mockWalletProviderServiceImpl.ts';
import { BrowserWalletServiceImpl } from '#lib/souvenir/framework/web3/browserWalletServiceImpl.ts';
import { ViemSouvenirContractServiceImpl } from '#lib/souvenir/framework/web3/viemSouvenirContractServiceImpl.ts';
import { WalletSessionRegistry } from '#lib/souvenir/framework/web3/walletSessionRegistry.ts';
import { dev } from '$app/env';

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
