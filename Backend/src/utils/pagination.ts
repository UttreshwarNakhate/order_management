export interface PaginationParams {
  page: number
  limit: number
  skip: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

export function parsePagination(query: { page?: string; limit?: string }): PaginationParams {
  const page = Math.max(1, Number.parseInt(query.page ?? '', 10) || DEFAULT_PAGE)
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Number.parseInt(query.limit ?? '', 10) || DEFAULT_LIMIT),
  )

  return { page, limit, skip: (page - 1) * limit }
}

export function buildPaginationMeta(
  params: Pick<PaginationParams, 'page' | 'limit'>,
  total: number,
): PaginationMeta {
  return {
    page: params.page,
    limit: params.limit,
    total,
    totalPages: Math.ceil(total / params.limit),
  }
}
