import type { AuthRepository } from '#lib/auth/application/port/authRepository.ts';
import type { User } from '#lib/auth/domain/entity/user.ts';

export class GetCurrentUserUseCase {
	constructor(private readonly authRepository: AuthRepository) {}

	async execute(): Promise<User | null> {
		return await this.authRepository.getCurrentUser();
	}
}
