import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Vendor } from '../models/vendor.models';
import { VendorProject, CreateVendorProjectRequest } from '../models/project.models';
import { OrgVendorPayment } from '../models/payment.models';

@Injectable({ providedIn: 'root' })
export class OrgAdminVendorService {
  private vendorApiUrl = `${environment.apiUrl}/vendors`;
  private projectApiUrl = `${environment.apiUrl}/projects/vendor`;
  private paymentApiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}
  
  // Vendor Management (No changes needed here)
  getVendorsForMyOrg(): Observable<Vendor[]> { return this.http.get<Vendor[]>(`${this.vendorApiUrl}/organization`); }
  registerVendor(data: any): Observable<Vendor> { return this.http.post<Vendor>(`${this.vendorApiUrl}/register`, data); }

  // Project/Service Requests (No changes needed here)
  createServiceRequest(data: CreateVendorProjectRequest): Observable<VendorProject> { return this.http.post<VendorProject>(`${this.projectApiUrl}/create`, data); }
  getServiceRequestsForMyOrg(): Observable<VendorProject[]> { return this.http.get<VendorProject[]>(`${this.projectApiUrl}/organization`); }

  /**
   * CORRECTED ENDPOINT
   * Fetches PENDING vendor payment requests for the logged-in organization.
   * Corresponds to: @GetMapping("/org/pending") in PaymentRequestVendorController
   */
  getPendingVendorPayments(): Observable<OrgVendorPayment[]> {
    return this.http.get<OrgVendorPayment[]>(`${this.paymentApiUrl}/org/pending`);
  }
  
  /**
   * CORRECTED ENDPOINT
   * Approves a vendor payment request.
   * Corresponds to: @PostMapping("/org/approve/{id}") in PaymentRequestVendorController
   */
  approveVendorPayment(paymentId: number): Observable<OrgVendorPayment> {
    return this.http.post<OrgVendorPayment>(`${this.paymentApiUrl}/org/approve/${paymentId}`, {});
  }
  
  /**
   * CORRECTED ENDPOINT
   * Rejects a vendor payment request.
   * Corresponds to: @PostMapping("/org/reject/{id}") in PaymentRequestVendorController
   */
  rejectVendorPayment(paymentId: number, reason: string): Observable<OrgVendorPayment> {
    const params = new HttpParams().set('reason', reason);
    // Backend expects POST, not PUT or other verbs for this action
    return this.http.post<OrgVendorPayment>(`${this.paymentApiUrl}/org/reject/${paymentId}`, {}, { params });
  }
}