import type { ImageRepository } from '#lib/image/application/port/imageRepository.ts';
import type { ImageInfo } from '#lib/image/domain/entity/imageInfo.ts';

export class UploadImageUseCase {
	constructor(private readonly imageRepository: ImageRepository) {}

	execute(file: File): Promise<ImageInfo> {
		return this.imageRepository.uploadImage(file);
	}
}
