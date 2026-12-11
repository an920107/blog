import type { WalletOptionDto } from '$lib/souvenir/adapter/gateway/dto/walletOptionDto';
import { type HexAddress, WalletAddress } from '$lib/souvenir/domain/entity/walletAddress';
import { WalletConnection } from '$lib/souvenir/domain/entity/walletConnection';

export class WalletSessionDto {
	readonly wallet: WalletOptionDto;
	readonly address: HexAddress;
	readonly chainId: number;

	constructor(props: { wallet: WalletOptionDto; address: HexAddress; chainId: number }) {
		this.wallet = props.wallet;
		this.address = props.address;
		this.chainId = props.chainId;
	}

	toEntity(): WalletConnection {
		return new WalletConnection({
			wallet: this.wallet.toEntity(),
			address: new WalletAddress(this.address),
			chainId: this.chainId,
		});
	}
}
