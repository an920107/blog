import { PostViewModel } from '#lib/post/adapter/presenter/viewModel/postViewModel.ts';
import type { GetRelatedPostsUseCase } from '#lib/post/application/useCase/getRelatedPostsUseCase.ts';
import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';

export interface RelatedPostsTriggerParams {
	id: string | number;
	limit?: number;
}

export class RelatedPostsLoadedStore extends BaseActionStore<
	readonly PostViewModel[],
	RelatedPostsTriggerParams
> {
	constructor(
		private readonly getRelatedPostsUseCase: GetRelatedPostsUseCase,
		initialData?: readonly PostViewModel[]
	) {
		super(initialData ?? []);
	}

	protected async execute(params: RelatedPostsTriggerParams): Promise<readonly PostViewModel[]> {
		const posts = await this.getRelatedPostsUseCase.execute(params.id, params.limit);
		return posts.map((post) => PostViewModel.fromEntity(post));
	}
}
