import { Links } from '#lib/links.ts';
import type { HexAddress, WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export class WalletAddressViewModel {
	readonly full: HexAddress;
	readonly truncated: string;
	readonly etherscanUrl: URL;

	private constructor(props: { full: HexAddress; truncated: string; etherscanUrl: URL }) {
		this.full = props.full;
		this.truncated = props.truncated;
		this.etherscanUrl = props.etherscanUrl;
	}

	static fromEntity(address: WalletAddress): WalletAddressViewModel {
		const raw = address.value;
		const truncated = raw.length <= 12 ? raw : `${raw.slice(0, 6)}...${raw.slice(-4)}`;
		return new WalletAddressViewModel({
			full: raw,
			truncated,
			etherscanUrl: Links.ETHERSCAN_ADDRESS(raw),
		});
	}
}
