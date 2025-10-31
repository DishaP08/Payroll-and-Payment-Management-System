export interface Organization {
  orgId: number;
  name?: string; 
}

export interface ProcessedEmployeeResponse {
  empId: number;
  name: string;
  netSalary: number;
}

export interface SkippedEmployeeResponse {
  empId: number;
  name: string;
  reason: string;
}

export interface PayrollBatchResponse {
  batchId: number;
  year: number;
  month: number;
  status: string;
  batchNumber:number,
  remarks?: string;
  organization: Organization; 
  processedEmployees: ProcessedEmployeeResponse[];
  skippedEmployees: SkippedEmployeeResponse[];
}
