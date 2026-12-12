import {
	BaseError,
	ContractFunctionRevertedError,
	InsufficientFundsError,
	UserRejectedRequestError,
} from 'viem';

import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import { hasProviderErrorCode } from '#lib/souvenir/framework/web3/eip1193.ts';

export function mapViemError(error: unknown): SouvenirError {
	if (error instanceof SouvenirError) {
		return error;
	}

	if (hasProviderErrorCode(error, 4001)) {
		return new SouvenirError(SouvenirErrorCode.UserRejected, undefined, { cause: error });
	}

	if (error instanceof BaseError) {
		const rejected = error.walk(
			(err) => err instanceof UserRejectedRequestError || hasProviderErrorCode(err, 4001)
		);
		if (rejected) {
			return new SouvenirError(SouvenirErrorCode.UserRejected, undefined, { cause: error });
		}

		const reverted = error.walk((err) => err instanceof ContractFunctionRevertedError);
		if (reverted instanceof ContractFunctionRevertedError) {
			const errorName = reverted.data?.errorName;
			if (errorName === 'AlreadyClaimed') {
				return new SouvenirError(SouvenirErrorCode.AlreadyClaimed, undefined, { cause: error });
			}
			if (errorName === 'MintPaused') {
				return new SouvenirError(SouvenirErrorCode.MintPaused, undefined, { cause: error });
			}
		}

		const insufficientFunds = error.walk((err) => err instanceof InsufficientFundsError);
		if (insufficientFunds) {
			return new SouvenirError(SouvenirErrorCode.InsufficientFunds, undefined, { cause: error });
		}
	}

	if (error instanceof Error && error.message.toLowerCase().includes('insufficient funds')) {
		return new SouvenirError(SouvenirErrorCode.InsufficientFunds, undefined, { cause: error });
	}

	return new SouvenirError(SouvenirErrorCode.Unexpected, undefined, { cause: error });
}
