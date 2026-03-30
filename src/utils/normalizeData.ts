export function normalaizeData<T extends Record<string, any>>(
	data: T | T[] | null | undefined,
) {
	if (!data) {
		return [];
	}

	return Array.isArray(data) ? data : [data];
}
