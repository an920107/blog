import type { WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import type { WalletOption } from '#lib/souvenir/domain/entity/walletOption.ts';

export class WalletConnection {
	readonly wallet: WalletOption;
	readonly address: WalletAddress;
	readonly chainId: number;

	constructor(props: { wallet: WalletOption; address: WalletAddress; chainId: number }) {
		this.wallet = props.wallet;
		this.address = props.address;
		this.chainId = props.chainId;
	}

	isOnChain(targetChainId: number): boolean {
		return this.chainId === targetChainId;
	}

	withAddress(address: WalletAddress): WalletConnection {
		return new WalletConnection({
			wallet: this.wallet,
			address,
			chainId: this.chainId,
		});
	}

	withChainId(chainId: number): WalletConnection {
		return new WalletConnection({
			wallet: this.wallet,
			address: this.address,
			chainId,
		});
	}
}
