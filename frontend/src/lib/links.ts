import { Environment } from '#lib/environment.ts';

export abstract class Links {
	static readonly EXAMPLE: URL = new URL('https://example.com');
	static readonly GITHUB: URL = new URL('https://github.com/an920107');
	static readonly YOUTUBE: URL = new URL('https://www.youtube.com/@squidspirit16');
	static readonly EMAIL: URL = new URL('mailto:squid@squidspirit.com');
	static readonly RSS: URL = new URL('feed.xml', Environment.APP_BASE_URL);
	static readonly SOURCE_CODE: URL = new URL('https://git.squidspirit.com/squid/blog');
	static readonly SOUVENIR_CONTRACT_SOURCE: URL = new URL(
		'https://git.squidspirit.com/squid/squidspirit-mint-extension'
	);
	static readonly SOUVENIR_ETHERSCAN_WRITE: URL = new URL(
		'https://etherscan.io/address/0x97d51afa76e397ce01288c5ba0756982d8c822b4#writeContract#F2'
	);
	static readonly SOUVENIR_IMAGE: URL = new URL(
		'https://arweave.net/jemM2QWeD71xI47Igmc9C_sCzATigbgsI2c7mLFGab0'
	);
	static readonly SOUVENIR_METADATA: URL = new URL(
		'https://arweave.net/cWqRdCzx-zF9mgceeeCIJDkbEi32-hoAOIKRhytHkeA'
	);
	static readonly SOUVENIR_OPENSEA_COLLECTION: URL = new URL(
		'https://opensea.io/assets/ethereum/0xd20a9be442e769D5570BC6fe09838976fBEcE482'
	);

	static readonly ETHERSCAN_ADDRESS: (address: string) => URL = (address: string) =>
		new URL(`https://etherscan.io/address/${address}`);

	static readonly ETHERSCAN_TX: (txHash: string) => URL = (txHash: string) =>
		new URL(`https://etherscan.io/tx/${txHash}`);

	static readonly SOUVENIR_OPENSEA_TOKEN: (tokenId: bigint) => URL = (tokenId: bigint) =>
		new URL(
			`https://opensea.io/assets/ethereum/0xd20a9be442e769D5570BC6fe09838976fBEcE482/${tokenId.toString()}`
		);

	static readonly EMAIL_SHARE: (target: URL, subject: string, body: string) => URL = (
		target: URL,
		subject: string,
		body: string
	) => {
		const url = new URL('mailto:');
		// A mailto: query cannot be built with URL + searchParams: URLSearchParams encodes
		// spaces as '+', but RFC 6068 requires '%20' and mail clients do not restore '+'
		// back to a space. Encode the values manually instead.
		url.search = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
		return url;
	};

	static readonly FACEBOOK_SHARE: (target: URL) => URL = (target: URL) => {
		const url = new URL('https://www.facebook.com/sharer/sharer.php');
		url.searchParams.append('u', target.href);
		return url;
	};

	static readonly LINKEDIN_SHARE: (target: URL) => URL = (target: URL) => {
		const url = new URL('https://www.linkedin.com/sharing/share-offsite/');
		url.searchParams.append('url', target.href);
		return url;
	};

	static readonly X_SHARE: (target: URL, text: string) => URL = (target: URL, text: string) => {
		const url = new URL('https://x.com/intent/post');
		url.searchParams.append('url', target.href);
		url.searchParams.append('text', text);
		return url;
	};
}
