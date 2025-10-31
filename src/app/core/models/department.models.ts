export interface Department {
  deptId: number;
  name: string;
  orgId: number;
}

export interface CreateDepartmentRequest {
  name: string;
}