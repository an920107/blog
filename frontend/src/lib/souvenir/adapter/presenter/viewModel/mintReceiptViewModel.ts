import { Links } from '#lib/links.ts';
import type { MintReceipt } from '#lib/souvenir/domain/entity/mintReceipt.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import { Strings } from '#lib/strings.ts';

export class MintReceiptViewModel {
	readonly txHash: HexAddress;
	readonly tokenIdLabel: string | null;
	readonly openseaUrl: URL;
	readonly etherscanTxUrl: URL;

	private constructor(props: {
		txHash: HexAddress;
		tokenIdLabel: string | null;
		openseaUrl: URL;
		etherscanTxUrl: URL;
	}) {
		this.txHash = props.txHash;
		this.tokenIdLabel = props.tokenIdLabel;
		this.openseaUrl = props.openseaUrl;
		this.etherscanTxUrl = props.etherscanTxUrl;
	}

	static fromEntity(receipt: MintReceipt): MintReceiptViewModel {
		return new MintReceiptViewModel({
			txHash: receipt.txHash,
			tokenIdLabel:
				receipt.tokenId !== null
					? `${Strings.SOUVENIR_TOKEN_ID_PREFIX}${receipt.tokenId.toString()}`
					: null,
			openseaUrl:
				receipt.tokenId !== null
					? Links.SOUVENIR_OPENSEA_TOKEN(receipt.tokenId)
					: Links.SOUVENIR_OPENSEA_COLLECTION,
			etherscanTxUrl: Links.ETHERSCAN_TX(receipt.txHash),
		});
	}
}
