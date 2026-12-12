import { WalletAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';

export class SouvenirContractSpec {
	readonly chainId: number;
	readonly extensionAddress: WalletAddress;
	readonly legacyExtensionAddress: WalletAddress;
	readonly creatorContractAddress: WalletAddress;

	constructor(props: {
		chainId: number;
		extensionAddress: WalletAddress;
		legacyExtensionAddress: WalletAddress;
		creatorContractAddress: WalletAddress;
	}) {
		this.chainId = props.chainId;
		this.extensionAddress = props.extensionAddress;
		this.legacyExtensionAddress = props.legacyExtensionAddress;
		this.creatorContractAddress = props.creatorContractAddress;
	}

	static readonly MAINNET = new SouvenirContractSpec({
		chainId: 1,
		extensionAddress: new WalletAddress('0x97d51afa76e397ce01288c5ba0756982d8c822b4'),
		legacyExtensionAddress: new WalletAddress('0xa5b44f6bc3afe2cef726d1d7d9d4437c72cfe527'),
		creatorContractAddress: new WalletAddress('0xd20a9be442e769D5570BC6fe09838976fBEcE482'),
	});
}
