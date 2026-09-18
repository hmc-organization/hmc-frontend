export interface DepartmentDTO {
  id: number;
  name: string;
  description: string;
  status: string;
  grades?: string[];
}

export interface DepartmentPageResponse {
  items: DepartmentDTO[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
}

export interface DepartmentStatsDTO {
  totalDepartments: number;
  fullyActive: number;
  incompleteOrLocked: number;
  managedRooms: number;
}
