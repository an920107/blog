import { type AuthModule, createAuthModule } from '#lib/auth/composition.ts';
import { Environment } from '#lib/environment.ts';
import type { ImageInfoViewModel } from '#lib/image/adapter/presenter/viewModel/imageInfoViewModel.ts';
import { createImageModule, type ImageModule } from '#lib/image/composition.ts';
import type { LabelViewModel } from '#lib/label/adapter/presenter/viewModel/labelViewModel.ts';
import { createLabelModule, type LabelModule } from '#lib/label/composition.ts';
import type { PostInfoViewModel } from '#lib/post/adapter/presenter/viewModel/postInfoViewModel.ts';
import type { PostViewModel } from '#lib/post/adapter/presenter/viewModel/postViewModel.ts';
import { createPostModule, type PostModule } from '#lib/post/composition.ts';
import { createSeoModule, type SeoModule } from '#lib/seo/composition.ts';
import { DrawerConfiguredStore } from '#lib/shared/adapter/presenter/store/drawerConfiguredStore.ts';
import { ApiClient } from '#lib/shared/framework/http/apiClient.ts';
import { FetchHttpClient } from '#lib/shared/framework/http/fetchHttpClient.ts';
import { createMockFetch } from '#lib/shared/framework/mock/mockApiFetch.ts';
import { createSouvenirModule, type SouvenirModule } from '#lib/souvenir/composition.ts';
import { dev } from '$app/env';

export class Container {
	private readonly auth: AuthModule;
	private readonly image: ImageModule;
	private readonly label: LabelModule;
	private readonly post: PostModule;
	private readonly seo: SeoModule;
	private readonly souvenir: SouvenirModule;

	constructor(fetchFn: typeof fetch) {
		const useMock = dev && Environment.USE_MOCK_API;
		const effectiveFetch = useMock ? createMockFetch(fetchFn) : fetchFn;
		const apiClient = new ApiClient(new FetchHttpClient(effectiveFetch), Environment.API_BASE_URL);

		this.auth = createAuthModule(apiClient);
		this.image = createImageModule(apiClient);
		this.label = createLabelModule(apiClient);
		this.post = createPostModule(apiClient);
		this.seo = createSeoModule(this.post);
		this.souvenir = createSouvenirModule({ useMock });
	}

	createDrawerConfiguredStore(): DrawerConfiguredStore {
		return new DrawerConfiguredStore();
	}

	createAuthLoadedStore() {
		return this.auth.createAuthLoadedStore();
	}

	createImageUploadedStore() {
		return this.image.createImageUploadedStore();
	}

	createImagesListedStore(initialData?: readonly ImageInfoViewModel[]) {
		return this.image.createImagesListedStore(initialData);
	}

	createImageLoadedStore(initialData?: ImageInfoViewModel) {
		return this.image.createImageLoadedStore(initialData);
	}

	createImageDeletedStore() {
		return this.image.createImageDeletedStore();
	}

	createPostsListedStore(initialData?: readonly PostInfoViewModel[]) {
		return this.post.createPostsListedStore(initialData);
	}

	createPostLoadedStore(initialData?: PostViewModel) {
		return this.post.createPostLoadedStore(initialData);
	}

	createRelatedPostsLoadedStore(initialData?: readonly PostViewModel[]) {
		return this.post.createRelatedPostsLoadedStore(initialData);
	}

	createPostCreatedStore() {
		return this.post.createPostCreatedStore();
	}

	createPostUpdatedStore() {
		return this.post.createPostUpdatedStore();
	}

	createPostPagesListedStore() {
		return this.seo.createPostPagesListedStore();
	}

	createLabelsListedStore(initialData?: readonly LabelViewModel[]) {
		return this.label.createLabelsListedStore(initialData);
	}

	createLabelLoadedStore(initialData?: LabelViewModel) {
		return this.label.createLabelLoadedStore(initialData);
	}

	createLabelCreatedStore() {
		return this.label.createLabelCreatedStore();
	}

	createLabelUpdatedStore() {
		return this.label.createLabelUpdatedStore();
	}

	createSouvenirWalletsDiscoveredStore() {
		return this.souvenir.createWalletsDiscoveredStore();
	}

	createSouvenirWalletConnectedStore() {
		return this.souvenir.createWalletConnectedStore();
	}

	createSouvenirNetworkSwitchedStore() {
		return this.souvenir.createNetworkSwitchedStore();
	}

	createSouvenirEligibilityCheckedStore() {
		return this.souvenir.createEligibilityCheckedStore();
	}

	createSouvenirMintedStore() {
		return this.souvenir.createSouvenirMintedStore();
	}

	getSouvenirContractInfo() {
		return this.souvenir.getContractInfo();
	}

	getSouvenirMockScenario() {
		return this.souvenir.getMockScenario();
	}
}
