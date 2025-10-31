export interface Grievance {
  grievanceId: number;
  employeeName: string;
  month: number;
  year: number;
  message: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESOLVED';
  remark: string;
}

export interface GrievanceRequest {
  month: number;
  year: number;
  message: string;
}