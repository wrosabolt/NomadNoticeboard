export interface Profile {
  id: string;
  email: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  specialty: string | null;
  bio: string | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  created_at: string;
}

export interface Notice {
  id: string;
  title: string;
  description: string;
  category_id: string[];
  author_id: string;
  location_name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  price: string | null;
  price_currency: string;
  images: string[];
  contact_info: Record<string, any> | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoticeRating {
  id: string;
  notice_id: string;
  user_id: string;
  rating: number;
  review: string | null;
  created_at: string;
}

export interface NoticeWithDetails extends Notice {
  categories: Category[];
  profiles: Profile;
  average_rating?: number;
  rating_count?: number;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  price: string | null;
  price_currency: string;
  contact_info: {
    email?: string;
    phone?: string;
    website?: string;
  } | null;
  category_id: string[];
  images: string[];
  author_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LocationWithDetails extends Location {
  categories: Category[];
  profiles: Profile;
}
