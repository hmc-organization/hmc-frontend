export interface DepartmentDTO {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export interface DepartmentPageResponse {
  items: DepartmentDTO[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
}
