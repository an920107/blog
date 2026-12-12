import type { CreateLabelRequestDto } from '#lib/label/adapter/gateway/dto/createLabelRequestDto.ts';
import { LabelResponseDto } from '#lib/label/adapter/gateway/dto/labelResponseDto.ts';
import type { UpdateLabelRequestDto } from '#lib/label/adapter/gateway/dto/updateLabelRequestDto.ts';
import type { LabelApiService } from '#lib/label/adapter/port/labelApiService.ts';
import { ApiClient } from '#lib/shared/framework/http/apiClient.ts';
import { HttpStatusCode } from '#lib/shared/framework/http/httpStatusCode.ts';

export class LabelApiServiceImpl implements LabelApiService {
	constructor(private readonly apiClient: ApiClient) {}

	getAllLabels(): Promise<LabelResponseDto[]> {
		return this.apiClient.getJsonArray('label', LabelResponseDto.fromJson);
	}

	getLabelById(id: number): Promise<LabelResponseDto | null> {
		return this.apiClient.getJsonOrNull(`label/${id}`, LabelResponseDto.fromJson, [
			HttpStatusCode.NOT_FOUND,
		]);
	}

	createLabel(payload: CreateLabelRequestDto): Promise<LabelResponseDto> {
		return this.apiClient.postJson('label', payload.toJson(), LabelResponseDto.fromJson);
	}

	updateLabel(id: number, payload: UpdateLabelRequestDto): Promise<LabelResponseDto> {
		return this.apiClient.putJson(`label/${id}`, payload.toJson(), LabelResponseDto.fromJson);
	}
}
