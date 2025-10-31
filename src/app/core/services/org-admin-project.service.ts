import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Project } from '../models/project.models';
import { ClientPaymentRequest, CreateClientPaymentRequest } from '../models/payment.models';

@Injectable({ providedIn: 'root' })
export class OrgAdminProjectService {
  private projectApiUrl = `${environment.apiUrl}/projects`;
  private paymentApiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  /**
   * Fetches all projects for the logged-in organization.
   * NOTE: Your backend doesn't have this endpoint yet. We will assume it's `/api/projects/organization`.
   * You will need to add this to your Spring Boot `ProjectRequestController`.
   */
  getProjectsForMyOrg(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.projectApiUrl}/organization`);
  }

  /**
   * Fetches all payment requests created by the logged-in organization.
   */
  getPaymentsForMyOrg(): Observable<ClientPaymentRequest[]> {
    return this.http.get<ClientPaymentRequest[]>(`${this.paymentApiUrl}/organization`);
  }

  /**
   * Creates a new payment request to be sent to a client.
   */
  createPaymentRequest(data: CreateClientPaymentRequest): Observable<ClientPaymentRequest> {
    return this.http.post<ClientPaymentRequest>(`${this.paymentApiUrl}/create`, data);
  }
}