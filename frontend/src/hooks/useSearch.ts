import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { searchAPI } from '../services/api';

export function useSearch() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'best_match';
  const minPrice = searchParams.get('min_price');
  const maxPrice = searchParams.get('max_price');

  const { data, isLoading, error } = useQuery({
    queryKey: ['search', query, category, sort, minPrice, maxPrice],
    queryFn: () =>
      searchAPI.search(query, {
        category: category || undefined,
        sort_by: sort,
        min_price: minPrice ? Number(minPrice) : undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
      }),
    enabled: query.length >= 2,
  });

  return {
    results: data?.data?.results || [],
    total: data?.data?.total_results || 0,
    scrapeInfo: data?.data?.scrape_info,
    appliedFilters: data?.data?.applied_filters,
    parsedQuery: data?.data?.parsed_query,
    isLoading,
    error,
    query,
  };
}
