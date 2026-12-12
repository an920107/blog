import { AuthRepositoryImpl } from '#lib/auth/adapter/gateway/authRepositoryImpl.ts';
import { AuthLoadedStore } from '#lib/auth/adapter/presenter/store/authLoadedStore.ts';
import type { AuthRepository } from '#lib/auth/application/port/authRepository.ts';
import { GetCurrentUserUseCase } from '#lib/auth/application/useCase/getCurrentUserUseCase.ts';
import { AuthApiServiceImpl } from '#lib/auth/framework/api/authApiServiceImpl.ts';
import type { ApiClient } from '#lib/shared/framework/http/apiClient.ts';

export function createAuthModule(apiClient: ApiClient) {
	const apiService = new AuthApiServiceImpl(apiClient);
	const repository: AuthRepository = new AuthRepositoryImpl(apiService);
	const getCurrentUserUseCase = new GetCurrentUserUseCase(repository);

	return {
		getCurrentUserUseCase,
		createAuthLoadedStore: () => new AuthLoadedStore(getCurrentUserUseCase),
	};
}

export type AuthModule = ReturnType<typeof createAuthModule>;
