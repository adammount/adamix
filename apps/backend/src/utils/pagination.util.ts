export interface IPageParams {
	page: number
	limit: number
}

export function getPageRange({ page, limit }: IPageParams) {
	return { skip: (page - 1) * limit, take: limit }
}

export function getPageMeta({ page, limit }: IPageParams, totalCount: number) {
	return {
		page,
		limit,
		totalCount,
		totalPages: Math.ceil(totalCount / limit)
	}
}

export function splitPageRange(
	{ page, limit }: IPageParams,
	primaryCount: number
) {
	const start = (page - 1) * limit
	const end = start + limit
	const primaryTake = Math.max(0, Math.min(end, primaryCount) - start)

	return {
		primary: { skip: Math.min(start, primaryCount), take: primaryTake },
		rest: {
			skip: Math.max(0, start - primaryCount),
			take: limit - primaryTake
		}
	}
}
