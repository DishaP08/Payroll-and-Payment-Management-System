export interface SalarySlip {
  slipId: number;
  empId: number;
  month: number;
  year: number;
  pdfUrl: string;
  status: string;
}