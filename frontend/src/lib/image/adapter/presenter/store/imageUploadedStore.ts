import { ImageInfoViewModel } from '#lib/image/adapter/presenter/viewModel/imageInfoViewModel.ts';
import type { UploadImageUseCase } from '#lib/image/application/useCase/uploadImageUseCase.ts';
import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';

export class ImageUploadedStore extends BaseActionStore<ImageInfoViewModel, File> {
	constructor(private readonly uploadImageUseCase: UploadImageUseCase) {
		super();
	}

	protected async execute(file: File): Promise<ImageInfoViewModel> {
		const imageInfo = await this.uploadImageUseCase.execute(file);

		return ImageInfoViewModel.fromEntity(imageInfo);
	}
}
