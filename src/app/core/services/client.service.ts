import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Project, CreateProjectRequest } from '../models/project.models';
import { ClientPaymentRequest } from '../models/payment.models';
import { HttpParams } from '@angular/common/http';
@Injectable({ providedIn: 'root' })
export class ClientService {
  private projectApiUrl = `${environment.apiUrl}/projects`;
  private paymentApiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  // Projects
  getMyProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.projectApiUrl}/my-projects`);
  }

  createProject(data: CreateProjectRequest): Observable<Project> {
    return this.http.post<Project>(`${this.projectApiUrl}/create`, data);
  }

  // Payments
  getMyPayments(): Observable<ClientPaymentRequest[]> {
    return this.http.get<ClientPaymentRequest[]>(`${this.paymentApiUrl}/my-payments`);
  }

  approvePayment(paymentId: number): Observable<ClientPaymentRequest> {
    return this.http.put<ClientPaymentRequest>(`${this.paymentApiUrl}/approve/${paymentId}`, {});
  }

  rejectPayment(paymentId: number,reason: string): Observable<ClientPaymentRequest> {
    const params = new HttpParams().set('reason', reason); // <-- Create HttpParams
    return this.http.put<ClientPaymentRequest>(`${this.paymentApiUrl}/reject/${paymentId}`, {}, { params });
  }
}