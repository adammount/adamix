import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { categoryService } from '@/entities/category'

import { nullIfNotFound } from '@/shared/api/axios'
import { PAGE } from '@/shared/config/public-page'
import type { TPageSlugProp } from '@/shared/types/page.types'
import { PageHeading } from '@/shared/ui/page-heading'

import { CategoryVideos } from './category-videos'

export const revalidate = 100

const getCategory = cache((slug: string) =>
	categoryService
		.getBySlug(slug, { page: 1, limit: 1 })
		.then(({ category }) => category)
		.catch(nullIfNotFound)
)

export async function generateMetadata({ params }: TPageSlugProp): Promise<Metadata> {
	const { slug } = await params
	const category = await getCategory(slug)

	if (!category) return {}

	return {
		title: category.name,
		alternates: {
			canonical: PAGE.CATEGORY(slug)
		}
	}
}

export default async function CategoryPage({ params }: TPageSlugProp) {
	const { slug } = await params
	const category = await getCategory(slug)

	if (!category) notFound()

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>{category.name}</PageHeading>
			<CategoryVideos slug={slug} />
		</section>
	)
}
