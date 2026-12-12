import { WalletAddressViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletAddressViewModel.ts';
import { WalletOptionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletOptionViewModel.ts';
import type { WalletConnection } from '#lib/souvenir/domain/entity/walletConnection.ts';

export class WalletConnectionViewModel {
	readonly wallet: WalletOptionViewModel;
	readonly address: WalletAddressViewModel;
	readonly chainId: number;
	readonly isWrongNetwork: boolean;
	private readonly entity: WalletConnection;

	private constructor(props: {
		wallet: WalletOptionViewModel;
		address: WalletAddressViewModel;
		chainId: number;
		isWrongNetwork: boolean;
		entity: WalletConnection;
	}) {
		this.wallet = props.wallet;
		this.address = props.address;
		this.chainId = props.chainId;
		this.isWrongNetwork = props.isWrongNetwork;
		this.entity = props.entity;
	}

	static fromEntity(
		connection: WalletConnection,
		targetChainId: number
	): WalletConnectionViewModel {
		return new WalletConnectionViewModel({
			wallet: WalletOptionViewModel.fromEntity(connection.wallet),
			address: WalletAddressViewModel.fromEntity(connection.address),
			chainId: connection.chainId,
			isWrongNetwork: !connection.isOnChain(targetChainId),
			entity: connection,
		});
	}

	toEntity(): WalletConnection {
		return this.entity;
	}
}
