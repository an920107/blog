import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export class MintReceipt {
	readonly txHash: HexAddress;
	readonly tokenId: bigint | null;

	constructor(props: { txHash: HexAddress; tokenId: bigint | null }) {
		this.txHash = props.txHash;
		this.tokenId = props.tokenId;
	}
}
