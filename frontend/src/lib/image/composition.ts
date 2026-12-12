import { ImageRepositoryImpl } from '#lib/image/adapter/gateway/imageRepositoryImpl.ts';
import { ImageDeletedStore } from '#lib/image/adapter/presenter/store/imageDeletedStore.ts';
import { ImageLoadedStore } from '#lib/image/adapter/presenter/store/imageLoadedStore.ts';
import { ImagesListedStore } from '#lib/image/adapter/presenter/store/imagesListedStore.ts';
import { ImageUploadedStore } from '#lib/image/adapter/presenter/store/imageUploadedStore.ts';
import type { ImageInfoViewModel } from '#lib/image/adapter/presenter/viewModel/imageInfoViewModel.ts';
import type { ImageRepository } from '#lib/image/application/port/imageRepository.ts';
import { DeleteImageUseCase } from '#lib/image/application/useCase/deleteImageUseCase.ts';
import { GetImageInfoUseCase } from '#lib/image/application/useCase/getImageInfoUseCase.ts';
import { ListImagesUseCase } from '#lib/image/application/useCase/listImagesUseCase.ts';
import { UploadImageUseCase } from '#lib/image/application/useCase/uploadImageUseCase.ts';
import { ImageApiServiceImpl } from '#lib/image/framework/api/imageApiServiceImpl.ts';
import type { ApiClient } from '#lib/shared/framework/http/apiClient.ts';

export function createImageModule(apiClient: ApiClient) {
	const apiService = new ImageApiServiceImpl(apiClient);
	const repository: ImageRepository = new ImageRepositoryImpl(apiService);
	const uploadImageUseCase = new UploadImageUseCase(repository);
	const listImagesUseCase = new ListImagesUseCase(repository);
	const getImageInfoUseCase = new GetImageInfoUseCase(repository);
	const deleteImageUseCase = new DeleteImageUseCase(repository);

	return {
		createImageUploadedStore: () => new ImageUploadedStore(uploadImageUseCase),
		createImagesListedStore: (initialData?: readonly ImageInfoViewModel[]) =>
			new ImagesListedStore(listImagesUseCase, initialData),
		createImageLoadedStore: (initialData?: ImageInfoViewModel) =>
			new ImageLoadedStore(getImageInfoUseCase, initialData),
		createImageDeletedStore: () => new ImageDeletedStore(deleteImageUseCase),
	};
}

export type ImageModule = ReturnType<typeof createImageModule>;
