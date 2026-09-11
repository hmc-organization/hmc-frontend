export interface UserDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  specialty: string;
  departmentId?: number;
  grade?: string;
  doctorType?: string;
  lastAccess: string;

  licenseNumber?: string;
  cin?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
}
