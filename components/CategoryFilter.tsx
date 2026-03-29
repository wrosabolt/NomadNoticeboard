'use client';

import { Hotel, Building2, Briefcase, Mountain, Users, Wrench, MoreHorizontal } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';

const iconMap: Record<string, any> = {
  Hotel,
  Building2,
  Briefcase,
  Mountain,
  Users,
  Wrench,
  MoreHorizontal,
};

interface CategoryFilterProps {
  selectedCategories: string[];
  onSelectCategory: (slug: string) => void;
}

export default function CategoryFilter({ selectedCategories = [], onSelectCategory }: CategoryFilterProps) {
  const { categories: dbCategories } = useCategories();

  const allCategories = [
    { slug: 'all', name: 'All', icon: null },
    ...dbCategories.map(cat => ({
      slug: cat.slug,
      name: cat.name,
      icon: iconMap[cat.icon] || null,
    })),
  ];
  const categoryColors = [
    { gradient: 'from-blue-600 to-cyan-500', border: 'border-cyan-500', hover: 'hover:border-cyan-500 hover:bg-cyan-900/20' },
    { gradient: 'from-purple-600 to-pink-500', border: 'border-pink-500', hover: 'hover:border-pink-500 hover:bg-pink-900/20' },
    { gradient: 'from-pink-600 to-rose-500', border: 'border-rose-500', hover: 'hover:border-rose-500 hover:bg-rose-900/20' },
    { gradient: 'from-indigo-600 to-purple-500', border: 'border-purple-500', hover: 'hover:border-purple-500 hover:bg-purple-900/20' },
    { gradient: 'from-emerald-600 to-teal-500', border: 'border-teal-500', hover: 'hover:border-teal-500 hover:bg-teal-900/20' },
    { gradient: 'from-orange-600 to-amber-500', border: 'border-amber-500', hover: 'hover:border-amber-500 hover:bg-amber-900/20' },
    { gradient: 'from-fuchsia-600 to-pink-500', border: 'border-fuchsia-500', hover: 'hover:border-fuchsia-500 hover:bg-fuchsia-900/20' },
  ];

  return (
    <div className="flex overflow-x-auto pb-2 gap-2 sm:gap-3 scrollbar-hide bg-gradient-to-r from-transparent via-purple-900/10 to-transparent p-2 rounded-lg">
      {allCategories.map((category, index) => {
        const Icon = category.icon;
        const isSelected = category.slug === 'all'
          ? selectedCategories.length === 0
          : selectedCategories.includes(category.slug);
        const colorScheme = categoryColors[index % categoryColors.length];

        return (
          <button
            key={category.slug}
            onClick={() => onSelectCategory(category.slug)}
            className={`flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-5 py-2 sm:py-3 rounded-lg border transition-all duration-300 whitespace-nowrap ${
              isSelected
                ? `bg-gradient-to-r ${colorScheme.gradient} ${colorScheme.border} text-white shadow-lg shadow-purple-500/30`
                : `bg-gray-900/50 border-gray-700 text-gray-300 ${colorScheme.hover} backdrop-blur-sm`
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            <span className="text-xs sm:text-sm font-medium">{category.name}</span>
          </button>
        );
      })}
    </div>
  );
}