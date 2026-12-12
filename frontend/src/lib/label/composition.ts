import { LabelRepositoryImpl } from '#lib/label/adapter/gateway/labelRepositoryImpl.ts';
import { LabelCreatedStore } from '#lib/label/adapter/presenter/store/labelCreatedStore.ts';
import { LabelLoadedStore } from '#lib/label/adapter/presenter/store/labelLoadedStore.ts';
import { LabelsListedStore } from '#lib/label/adapter/presenter/store/labelsListedStore.ts';
import { LabelUpdatedStore } from '#lib/label/adapter/presenter/store/labelUpdatedStore.ts';
import type { LabelViewModel } from '#lib/label/adapter/presenter/viewModel/labelViewModel.ts';
import type { LabelRepository } from '#lib/label/application/port/labelRepository.ts';
import { CreateLabelUseCase } from '#lib/label/application/useCase/createLabelUseCase.ts';
import { GetAllLabelsUseCase } from '#lib/label/application/useCase/getAllLabelsUseCase.ts';
import { GetLabelUseCase } from '#lib/label/application/useCase/getLabelUseCase.ts';
import { UpdateLabelUseCase } from '#lib/label/application/useCase/updateLabelUseCase.ts';
import { LabelApiServiceImpl } from '#lib/label/framework/api/labelApiServiceImpl.ts';
import type { ApiClient } from '#lib/shared/framework/http/apiClient.ts';

export function createLabelModule(apiClient: ApiClient) {
	const apiService = new LabelApiServiceImpl(apiClient);
	const repository: LabelRepository = new LabelRepositoryImpl(apiService);
	const getAllLabelsUseCase = new GetAllLabelsUseCase(repository);
	const getLabelUseCase = new GetLabelUseCase(repository);
	const createLabelUseCase = new CreateLabelUseCase(repository);
	const updateLabelUseCase = new UpdateLabelUseCase(repository);

	return {
		createLabelsListedStore: (initialData?: readonly LabelViewModel[]) =>
			new LabelsListedStore(getAllLabelsUseCase, initialData),
		createLabelLoadedStore: (initialData?: LabelViewModel) =>
			new LabelLoadedStore(getLabelUseCase, initialData),
		createLabelCreatedStore: () => new LabelCreatedStore(createLabelUseCase),
		createLabelUpdatedStore: () => new LabelUpdatedStore(updateLabelUseCase),
	};
}

export type LabelModule = ReturnType<typeof createLabelModule>;
