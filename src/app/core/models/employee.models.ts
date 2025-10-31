export interface PendingEmployeeResponse {
  empId: number;
  name: string;
  email: string;
  status: string;
  kycUrl: string;
}
export interface Employee {
  empId: number;
  name: string;
  email: string;
  status: string;
  kycDocumentUrl: string;
  remarks?: string;
}