import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PayrollBatchResponse } from '../models/payroll.models';

@Injectable({ providedIn: 'root' })
export class PayrollService {
  private apiUrl = `${environment.apiUrl}/payroll`;
  constructor(private http: HttpClient) {}
  
  initiatePayroll(data: { year: number; month: number, batchNumber: number }): Observable<PayrollBatchResponse> {
    return this.http.post<PayrollBatchResponse>(`${this.apiUrl}/initiate`, data);
  }
  
  getMyPayrollBatches(): Observable<PayrollBatchResponse[]> {
    return this.http.get<PayrollBatchResponse[]>(`${this.apiUrl}/my-batches`);
  }

  getBatchById(batchId: number): Observable<PayrollBatchResponse> {
    return this.http.get<PayrollBatchResponse>(`${this.apiUrl}/my-batches/${batchId}`);
  }
}