<script lang="ts">
	import { setContext } from 'svelte';

	import { getContainer } from '#lib/shared/framework/ui/containerContext.ts';
	import { EligibilityCheckedStore } from '#lib/souvenir/adapter/presenter/store/eligibilityCheckedStore.ts';
	import { NetworkSwitchedStore } from '#lib/souvenir/adapter/presenter/store/networkSwitchedStore.ts';
	import { SouvenirMintedStore } from '#lib/souvenir/adapter/presenter/store/souvenirMintedStore.ts';
	import { WalletConnectedStore } from '#lib/souvenir/adapter/presenter/store/walletConnectedStore.ts';
	import { WalletsDiscoveredStore } from '#lib/souvenir/adapter/presenter/store/walletsDiscoveredStore.ts';
	import SouvenirPage from '#lib/souvenir/framework/ui/SouvenirPage.svelte';

	const container = getContainer();

	setContext(WalletsDiscoveredStore.name, container.createSouvenirWalletsDiscoveredStore());
	setContext(WalletConnectedStore.name, container.createSouvenirWalletConnectedStore());
	setContext(NetworkSwitchedStore.name, container.createSouvenirNetworkSwitchedStore());
	setContext(EligibilityCheckedStore.name, container.createSouvenirEligibilityCheckedStore());
	setContext(SouvenirMintedStore.name, container.createSouvenirMintedStore());

	const contractInfo = container.getSouvenirContractInfo();
	const mockScenario = container.getSouvenirMockScenario();
</script>

<SouvenirPage {contractInfo} {mockScenario} />
