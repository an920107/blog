import { PostRepositoryImpl } from '#lib/post/adapter/gateway/postRepositoryImpl.ts';
import { PostCreatedStore } from '#lib/post/adapter/presenter/store/postCreatedStore.ts';
import { PostLoadedStore } from '#lib/post/adapter/presenter/store/postLoadedStore.ts';
import { PostsListedStore } from '#lib/post/adapter/presenter/store/postsListedStore.ts';
import { PostUpdatedStore } from '#lib/post/adapter/presenter/store/postUpdatedStore.ts';
import { RelatedPostsLoadedStore } from '#lib/post/adapter/presenter/store/relatedPostsLoadedStore.ts';
import type { PostInfoViewModel } from '#lib/post/adapter/presenter/viewModel/postInfoViewModel.ts';
import type { PostViewModel } from '#lib/post/adapter/presenter/viewModel/postViewModel.ts';
import type { PostRepository } from '#lib/post/application/port/postRepository.ts';
import { CreatePostUseCase } from '#lib/post/application/useCase/createPostUseCase.ts';
import { GetAllPostsUseCase } from '#lib/post/application/useCase/getAllPostsUseCase.ts';
import { GetPostUseCase } from '#lib/post/application/useCase/getPostUseCase.ts';
import { GetRelatedPostsUseCase } from '#lib/post/application/useCase/getRelatedPostsUseCase.ts';
import { UpdatePostUseCase } from '#lib/post/application/useCase/updatePostUseCase.ts';
import { PostApiServiceImpl } from '#lib/post/framework/api/postApiServiceImpl.ts';
import type { ApiClient } from '#lib/shared/framework/http/apiClient.ts';

export function createPostModule(apiClient: ApiClient) {
	const apiService = new PostApiServiceImpl(apiClient);
	const repository: PostRepository = new PostRepositoryImpl(apiService);
	const getAllPostsUseCase = new GetAllPostsUseCase(repository);
	const getPostUseCase = new GetPostUseCase(repository);
	const getRelatedPostsUseCase = new GetRelatedPostsUseCase(repository);
	const createPostUseCase = new CreatePostUseCase(repository);
	const updatePostUseCase = new UpdatePostUseCase(repository);

	return {
		getAllPostsUseCase,
		createPostsListedStore: (initialData?: readonly PostInfoViewModel[]) =>
			new PostsListedStore(getAllPostsUseCase, initialData),
		createPostLoadedStore: (initialData?: PostViewModel) =>
			new PostLoadedStore(getPostUseCase, initialData),
		createRelatedPostsLoadedStore: (initialData?: readonly PostViewModel[]) =>
			new RelatedPostsLoadedStore(getRelatedPostsUseCase, initialData),
		createPostCreatedStore: () => new PostCreatedStore(createPostUseCase),
		createPostUpdatedStore: () => new PostUpdatedStore(updatePostUseCase),
	};
}

export type PostModule = ReturnType<typeof createPostModule>;
