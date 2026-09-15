export interface DepartmentDTO {
  id: number;
  name: string;
  description: string;
  status: string;
  gradeCount?: number;
}

export interface DepartmentPageResponse {
  items: DepartmentDTO[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
}
