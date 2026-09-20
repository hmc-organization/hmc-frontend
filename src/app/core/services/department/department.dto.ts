export interface DepartmentDTO {
  id: number;
  name: string;
  description: string;
  status: string;
<<<<<<< HEAD
=======
  grades?: string[];
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
}

export interface DepartmentPageResponse {
  items: DepartmentDTO[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
}
<<<<<<< HEAD
=======

export interface DepartmentStatsDTO {
  totalDepartments: number;
  fullyActive: number;
  incompleteOrLocked: number;
  managedRooms: number;
}
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
