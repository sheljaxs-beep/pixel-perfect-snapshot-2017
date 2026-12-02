import { queryOptions } from '@tanstack/react-query';
import { getStoreCatalog } from './catalog.functions';
export const storeCatalogQuery = queryOptions({ queryKey: ['store-catalog'], queryFn: () => getStoreCatalog(), staleTime: 60_000 });
