import type { ImageInfo } from '#lib/image/domain/entity/imageInfo.ts';

export interface ImageRepository {
	uploadImage(file: File): Promise<ImageInfo>;
	listImages(): Promise<ImageInfo[]>;
	getImageInfo(id: number): Promise<ImageInfo>;
	deleteImage(id: number): Promise<void>;
}
