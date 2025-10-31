import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PendingOrganizationResponse } from '../models/organization.models';
// Create these models based on your backend DTOs
import { PendingEmployeeResponse } from '../models/employee.models';
import { PayrollBatchResponse } from '../models/payroll.models';
@Injectable({ providedIn: 'root' })
export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`;
  private paymentsApiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  // Organizations
  getPendingOrganizations(): Observable<PendingOrganizationResponse[]> {
    return this.http.get<PendingOrganizationResponse[]>(`${this.apiUrl}/organizations/pending`);
  }

  approveOrganization(orgId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/organizations/${orgId}/approve`, {});
  }

  rejectOrganization(orgId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/organizations/${orgId}/reject`, {});
  }

  // Employees
  getPendingEmployees(orgId: number): Observable<PendingEmployeeResponse[]> {
    return this.http.get<PendingEmployeeResponse[]>(`${this.apiUrl}/employees/pending/${orgId}`);
  }

  approveEmployee(empId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/employees/${empId}/approve`, {});
  }

  rejectEmployee(empId: number,reason: string): Observable<any> {
    const params = new HttpParams().set('reason', reason); 
    //return this.http.put(`${this.apiUrl}/employees/${empId}/reject`, {});
     return this.http.put(`${this.apiUrl}/employees/${empId}/reject`, {}, { params });
  }
  
  // Payroll Batches
  approvePayrollBatch(batchId: number): Observable<PayrollBatchResponse> {
    return this.http.put<PayrollBatchResponse>(`${this.apiUrl}/payroll/${batchId}/approve`, {});
  }
  
  rejectPayrollBatch(batchId: number, reason: string): Observable<PayrollBatchResponse> {
    //return this.http.put<PayrollBatchResponse>(`${this.apiUrl}/payroll/${batchId}/reject`, {});
    const params = new HttpParams().set('reason', reason); // <-- Create params
    return this.http.put<PayrollBatchResponse>(`${this.apiUrl}/payroll/${batchId}/reject`, {}, { params });
  }

  // Vendor Payments
  getPendingBankPayments(): Observable<any[]> { // Replace 'any' with a strong type
    return this.http.get<any[]>(`${this.paymentsApiUrl}/bank/pending`);
  }

  approveBankPayment(paymentId: number): Observable<any> {
    return this.http.post(`${this.paymentsApiUrl}/bank/approve/${paymentId}`, {});
  }

  // rejectBankPayment(paymentId: number, reason: string): Observable<any> {
  //   return this.http.post(`${this.paymentsApiUrl}/bank/reject/${paymentId}`, { params: { reason } });
  // }

  rejectBankPayment(paymentId: number, reason: string): Observable<any> {
    // THE FIX: Create HttpParams to add the 'reason' as a URL query parameter.
    const params = new HttpParams().set('reason', reason);
    
    // Pass the params object in the request options.
    return this.http.post(`${this.paymentsApiUrl}/bank/reject/${paymentId}`, {}, { params: params });
  }

  // Add this to the existing AdminService
getAllOrganizations(): Observable<any[]> { // Replace 'any' with a proper Organization model
  // NOTE: Your backend doesn't have an endpoint for this. We will assume one exists at `/api/admin/organizations/all`
  // If it doesn't, you need to add it to your Spring Boot AdminController.
  // For now, we mock the functionality. In a real scenario, you'd implement the endpoint.
  return this.http.get<any[]>(`${this.apiUrl}/organizations/all`); 
}

getPendingPayrollBatches(): Observable<PayrollBatchResponse[]> {
  return this.http.get<PayrollBatchResponse[]>(`${this.apiUrl}/payroll/pending`);
}

// Payroll Batches (existing methods)
// approvePayrollBatch(batchId: number): Observable<PayrollBatchResponse> {
//   return this.http.put<PayrollBatchResponse>(`${this.apiUrl}/payroll/${batchId}/approve`, {});
// }
      
// rejectPayrollBatch(batchId: number): Observable<PayrollBatchResponse> {
//   return this.http.put<PayrollBatchResponse>(`${this.apiUrl}/payroll/${batchId}/reject`, {});
// }
getActiveOrganizations(): Observable<any[]> { // Replace 'any' with an Organization model
  return this.http.get<any[]>(`${this.apiUrl}/organizations/active`);
}

}