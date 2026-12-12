import { MintReceipt } from '#lib/souvenir/domain/entity/mintReceipt.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export class MintReceiptDto {
	readonly txHash: HexAddress;
	readonly tokenId: bigint | null;

	constructor(props: { txHash: HexAddress; tokenId: bigint | null }) {
		this.txHash = props.txHash;
		this.tokenId = props.tokenId;
	}

	toEntity(): MintReceipt {
		return new MintReceipt({
			txHash: this.txHash,
			tokenId: this.tokenId,
		});
	}
}
