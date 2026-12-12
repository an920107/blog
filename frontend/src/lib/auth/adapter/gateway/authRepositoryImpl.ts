import type { AuthApiService } from '#lib/auth/adapter/port/authApiService.ts';
import type { AuthRepository } from '#lib/auth/application/port/authRepository.ts';
import type { User } from '#lib/auth/domain/entity/user.ts';

export class AuthRepositoryImpl implements AuthRepository {
	constructor(private readonly authApiService: AuthApiService) {}

	async getCurrentUser(): Promise<User | null> {
		const result = await this.authApiService.getCurrentUser();
		return result?.toEntity() ?? null;
	}
}
