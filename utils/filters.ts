import { NoticeWithDetails } from '../types/database.types';

export type SortOption = 'recent' | 'rating' | 'price-low' | 'price-high';

export interface FilterOptions {
  sortBy: SortOption;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}

export function filterAndSortNotices(
  notices: NoticeWithDetails[],
  options: FilterOptions
): NoticeWithDetails[] {
  let filtered = [...notices];

  if (options.minPrice !== undefined) {
    filtered = filtered.filter(notice => {
      if (!notice.price) return false;
      const price = parseFloat(notice.price);
      return !isNaN(price) && price >= options.minPrice!;
    });
  }

  if (options.maxPrice !== undefined) {
    filtered = filtered.filter(notice => {
      if (!notice.price) return true;
      const price = parseFloat(notice.price);
      return !isNaN(price) && price <= options.maxPrice!;
    });
  }

  if (options.minRating !== undefined) {
    filtered = filtered.filter(notice => {
      if (!notice.average_rating) return false;
      return notice.average_rating >= options.minRating!;
    });
  }

  switch (options.sortBy) {
    case 'recent':
      filtered.sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
    case 'rating':
      filtered.sort((a, b) => {
        const ratingA = a.average_rating || 0;
        const ratingB = b.average_rating || 0;
        return ratingB - ratingA;
      });
      break;
    case 'price-low':
      filtered.sort((a, b) => {
        const priceA = a.price ? parseFloat(a.price) : Infinity;
        const priceB = b.price ? parseFloat(b.price) : Infinity;
        return priceA - priceB;
      });
      break;
    case 'price-high':
      filtered.sort((a, b) => {
        const priceA = a.price ? parseFloat(a.price) : -Infinity;
        const priceB = b.price ? parseFloat(b.price) : -Infinity;
        return priceB - priceA;
      });
      break;
  }

  return filtered;
}
