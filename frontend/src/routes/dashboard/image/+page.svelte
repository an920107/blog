<script lang="ts">
	import { setContext } from 'svelte';

	import { ImageDeletedStore } from '#lib/image/adapter/presenter/store/imageDeletedStore.ts';
	import { ImagesListedStore } from '#lib/image/adapter/presenter/store/imagesListedStore.ts';
	import { ImageUploadedStore } from '#lib/image/adapter/presenter/store/imageUploadedStore.ts';
	import { ImageInfoViewModel } from '#lib/image/adapter/presenter/viewModel/imageInfoViewModel.ts';
	import ImageOverallDashboardPage from '#lib/image/framework/ui/ImageOverallDashboardPage.svelte';
	import { getContainer } from '#lib/shared/framework/ui/containerContext.ts';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const container = getContainer();

	const imageUploadedStore = container.createImageUploadedStore();
	setContext(ImageUploadedStore.name, imageUploadedStore);

	const imageDeletedStore = container.createImageDeletedStore();
	setContext(ImageDeletedStore.name, imageDeletedStore);

	const getInitialData = () =>
		data.dehydratedData?.map((image) => ImageInfoViewModel.rehydrate(image));
	const imagesListedStore = container.createImagesListedStore(getInitialData());
	setContext(ImagesListedStore.name, imagesListedStore);
</script>

<ImageOverallDashboardPage />
