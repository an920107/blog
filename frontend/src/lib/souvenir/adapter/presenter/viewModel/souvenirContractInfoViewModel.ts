import { WalletAddressViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletAddressViewModel.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';

export class SouvenirContractInfoViewModel {
	readonly chainId: number;
	readonly extensionAddress: WalletAddressViewModel;
	readonly creatorContractAddress: WalletAddressViewModel;

	private constructor(props: {
		chainId: number;
		extensionAddress: WalletAddressViewModel;
		creatorContractAddress: WalletAddressViewModel;
	}) {
		this.chainId = props.chainId;
		this.extensionAddress = props.extensionAddress;
		this.creatorContractAddress = props.creatorContractAddress;
	}

	static fromSpec(spec: SouvenirContractSpec): SouvenirContractInfoViewModel {
		return new SouvenirContractInfoViewModel({
			chainId: spec.chainId,
			extensionAddress: WalletAddressViewModel.fromEntity(spec.extensionAddress),
			creatorContractAddress: WalletAddressViewModel.fromEntity(spec.creatorContractAddress),
		});
	}
}
