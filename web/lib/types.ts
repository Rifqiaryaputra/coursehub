export type Course = {
  id: string;
  dbId: number | null;
  type: string;
  platform: string;
  accessType: string;
  provider: string | null;
  sourceUrl: string | null;
  certificateInfo: {
    id: string | null;
    en: string | null;
  };
  lastVerifiedAt: string | null;
  title: string;
  description: {
    id: string;
    en: string;
  };
  category: string;
  instructor: string;
  rating: number;
  duration: number;
  language: string;
  level: string;
  studentsNum: string;
  highlights: {
    id: string[];
    en: string[];
  };
  isNew: boolean;
  isExpired: boolean;
  slotsLeft: number;
  couponCode: string;
  postedAt: number;
  image: string;
  url: string;
};

export type CourseRow = {
  id: number;
  slug: string;
  type: string | null;
  platform?: string | null;
  access_type?: string | null;
  provider?: string | null;
  source_url?: string | null;
  certificate_info_id?: string | null;
  certificate_info_en?: string | null;
  last_verified_at?: string | null;
  title: string;
  description_id: string | null;
  description_en: string | null;
  category: string | null;
  instructor: string | null;
  rating: string | number | null;
  duration: string | number | null;
  language: string | null;
  level: string | null;
  students_num: string | null;
  highlights_id: unknown;
  highlights_en: unknown;
  is_new: boolean | null;
  is_expired: boolean | null;
  slots_left: number | null;
  coupon_code: string | null;
  image: string | null;
  url: string | null;
  created_at?: string | null;
};
