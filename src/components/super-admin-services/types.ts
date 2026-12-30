export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string;
  iconUrl: string | null;
  displayOrder: number;
  category: ServiceCategory;
}

export interface CategoryChild {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconUrl: string | null;
  displayOrder: number;
}

export interface Category extends CategoryChild {
  parentId: string | null;
  children: CategoryChild[];
}

export interface ServicesResponse {
  success: boolean;
  count: number;
  data: Service[];
}

export interface CategoriesResponse {
  success: boolean;
  count: number;
  data: Category[];
}

export type ServiceSort =
  | "display-order"
  | "name-asc"
  | "name-desc"
  | "category";
