import { PostViewModel } from '#lib/post/adapter/presenter/viewModel/postViewModel.ts';
import type { CreatePostDraftParams } from '#lib/post/application/port/postRepository.ts';
import type { CreatePostUseCase } from '#lib/post/application/useCase/createPostUseCase.ts';
import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';

export class PostCreatedStore extends BaseActionStore<PostViewModel, CreatePostDraftParams> {
	constructor(private readonly createPostUseCase: CreatePostUseCase) {
		super();
	}

	protected async execute(params: CreatePostDraftParams): Promise<PostViewModel> {
		const post = await this.createPostUseCase.execute(params);

		return PostViewModel.fromEntity(post);
	}
}
