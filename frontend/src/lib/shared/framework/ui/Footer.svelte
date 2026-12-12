<script lang="ts">
	import { Links } from '#lib/links.ts';
	import { cn } from '#lib/shared/framework/components/utils.ts';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';

	const currentYear = new Date().getFullYear();
</script>

<footer class="border-t border-border-strong text-center text-sm text-muted-foreground">
	<div class="md:hidden">
		{@render mobileLayout()}
	</div>
	<div class="max-md:hidden">
		{@render desktopLayout()}
	</div>
</footer>

{#snippet desktopLayout()}
	<div class="mx-auto flex max-w-7xl flex-row items-center justify-center gap-12 px-10 py-12">
		{@render icons()}
		{@render divider()}
		<div class="flex flex-col items-start gap-4">
			{@render links('start')}
			{@render copyright()}
		</div>
	</div>
{/snippet}

{#snippet mobileLayout()}
	<div class="mx-auto flex flex-col items-center justify-center gap-8 px-4 py-12">
		{@render icons()}
		{@render links('center')}
		{@render copyright()}
	</div>
{/snippet}

{#snippet icons()}
	<div class="flex flex-row items-center justify-center gap-x-4">
		<a
			href={Links.YOUTUBE.href}
			rel="external"
			target="_blank"
			aria-label={Strings.YOUTUBE_CHANNEL}
		>
			<i class="fa-brands fa-youtube text-[1rem]" title={Strings.YOUTUBE_CHANNEL}></i>
		</a>
		<a href={Links.EMAIL.href} rel="external" aria-label={Strings.EMAIL}>
			<i class="fa-solid fa-envelope text-[1rem]" title={Strings.EMAIL}></i>
		</a>
		<a href={Links.RSS.href} rel="external" target="_blank" aria-label={Strings.RSS_FEED}>
			<i class="fa-solid fa-square-rss text-[1rem]"></i>
		</a>
		<a
			href={Links.SOURCE_CODE.href}
			rel="external"
			target="_blank"
			aria-label={Strings.GIT_REPOSITORY}
		>
			<i class="fa-brands fa-git-alt text-[1.05rem]" title={Strings.GIT_REPOSITORY}></i>
		</a>
	</div>
{/snippet}

{#snippet links(align: 'center' | 'start')}
	{@const privacyPolicyName = 'privacy-policy'}
	{@const aiUsagePolicyName = 'ai-usage-policy'}
	<div class={cn('flex flex-col justify-center gap-1', `items-${align}`)}>
		<a href={resolve('/terms/[name]', { name: privacyPolicyName })}>{Strings.PRIVACY_POLICY}</a>
		<a href={resolve('/terms/[name]', { name: aiUsagePolicyName })}>{Strings.AI_USAGE_POLICY}</a>
		<a href={resolve('/souvenir')}>{Strings.SOUVENIR}</a>
	</div>
{/snippet}

{#snippet copyright()}
	<span>{Strings.COPYRIGHT_PREFIX} {currentYear} {Strings.SITE_OWNER}</span>
{/snippet}

{#snippet divider()}
	<div class="h-24 w-px bg-border-strong"></div>
{/snippet}
