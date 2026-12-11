import { parseAbi } from 'viem';

export const SOUVENIR_EXTENSION_ABI = parseAbi([
	'function mintActive() view returns (bool)',
	'function hasClaimed(address) view returns (bool)',
	'function mint() returns (uint256 tokenId)',
	'event Claimed(address indexed collector, uint256 indexed tokenId)',
	'error AlreadyClaimed()',
	'error MintPaused()',
	'error ReentrantCall()',
]);
