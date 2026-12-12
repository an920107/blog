<script lang="ts">
	import { getContext } from 'svelte';

	import { ImageLoadedStore } from '#lib/image/adapter/presenter/store/imageLoadedStore.ts';
	import Table from '#lib/shared/framework/components/ui/table/table.svelte';
	import TableBody from '#lib/shared/framework/components/ui/table/table-body.svelte';
	import TableCell from '#lib/shared/framework/components/ui/table/table-cell.svelte';
	import TableHead from '#lib/shared/framework/components/ui/table/table-head.svelte';
	import TableRow from '#lib/shared/framework/components/ui/table/table-row.svelte';
	import { copyToClipboard } from '#lib/shared/framework/ui/copyToClipboard.ts';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';

	const imageLoadedStore = getContext<ImageLoadedStore>(ImageLoadedStore.name);
	const imageState = $derived($imageLoadedStore);
	const image = $derived(imageState.data);
</script>

<div class="dashboard-container mb-10">
	<div class="flex flex-row items-center justify-between py-16">
		<h1 class="text-5xl font-bold text-heading">{Strings.IMAGE_DETAILS}</h1>
		<a
			href={resolve('/dashboard/image')}
			class="rounded-lg bg-muted px-4 py-2 text-muted-foreground transition-colors hover:bg-surface-muted"
		>
			{Strings.BACK_TO_GALLERY}
		</a>
	</div>

	{#if imageState.isSuccess() && image}
		<Table>
			<TableBody>
				<TableRow>
					<TableHead>{Strings.ID}</TableHead>
					<TableCell>{image.id}</TableCell>
				</TableRow>
				<TableRow>
					<TableHead>{Strings.MIME_TYPE}</TableHead>
					<TableCell>
						<span>{image.mimeType}</span>
					</TableCell>
				</TableRow>
				<TableRow>
					<TableHead>{Strings.URL}</TableHead>
					<TableCell>
						<div class="flex items-center gap-2">
							<span class="text-sm break-all">{image.url.href}</span>
							<button
								title={Strings.COPY_URL}
								onclick={() =>
									copyToClipboard(image.url.href, {
										successMessage: Strings.URL_COPIED,
									})}
							>
								<i class="fa-regular fa-clone"></i>
							</button>
						</div>
					</TableCell>
				</TableRow>
			</TableBody>
		</Table>

		<div class="mt-16">
			<div class="overflow-hidden bg-muted">
				<img src={image.url.href} alt="{Strings.IMAGE} {image.id}" class="w-full object-contain" />
			</div>
		</div>
	{:else if imageState.isLoading()}
		<div class="flex h-64 items-center justify-center">
			<p class="text-muted-foreground">{Strings.LOADING_IMAGE_DETAILS}</p>
		</div>
	{:else if imageState.isError()}
		<div class="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-destructive">
			<h3 class="font-bold">{Strings.ERROR}</h3>
			<p>{imageState.error?.message}</p>
		</div>
	{/if}
</div>
