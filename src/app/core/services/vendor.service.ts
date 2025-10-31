import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { VendorPaymentRequest } from '../models/payment.models';
import { VendorProject } from '../models/project.models';

@Injectable({ providedIn: 'root' })
export class VendorService {
  // Base URLs defined for clarity
  private projectsApiUrl = `${environment.apiUrl}/projects/vendor`;
  private paymentsApiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  /**
   * CORRECTED ENDPOINT
   * Fetches service requests for the logged-in vendor.
   * Corresponds to: @GetMapping("/vendor") in ProjectVendorRequestController
   */
  getMyServiceRequests(): Observable<VendorProject[]> {
    return this.http.get<VendorProject[]>(`${this.projectsApiUrl}/vendor`);
  }

  /**
   * CORRECTED ENDPOINT
   * Fetches payment requests created by the logged-in vendor.
   * Corresponds to: @GetMapping("/vendor") in PaymentRequestVendorController
   */
  getMyPayments(): Observable<VendorPaymentRequest[]> {
    return this.http.get<VendorPaymentRequest[]>(`${this.paymentsApiUrl}/vendor`);
  }

  /**
   * CORRECTED ENDPOINT
   * Creates a new payment request from the vendor.
   * Corresponds to: @PostMapping("/vendor/create") in PaymentRequestVendorController
   */
  createPaymentRequest(data: { amount: number; purpose: string }): Observable<VendorPaymentRequest> {
    return this.http.post<VendorPaymentRequest>(`${this.paymentsApiUrl}/vendor/create`, data);
  }
  approveServiceRequest(requestId: number): Observable<VendorProject> {
  return this.http.post<VendorProject>(`${this.projectsApiUrl}/${requestId}/approve`, {});
}

rejectServiceRequest(requestId: number): Observable<VendorProject> {
  return this.http.post<VendorProject>(`${this.projectsApiUrl}/${requestId}/reject`, {});
}
}