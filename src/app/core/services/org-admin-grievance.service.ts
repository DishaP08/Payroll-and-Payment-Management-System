import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Grievance } from '../models/grievance.models';

// This defines the payload for resolving a grievance
export interface ResolveGrievanceRequest {
  status: 'RESOLVED' | 'REJECTED'; // Org Admin can mark as Resolved or Reject it
  remark: string;
}

@Injectable({ providedIn: 'root' })
export class OrgAdminGrievanceService {
  private apiUrl = `${environment.apiUrl}/grievances`;

  constructor(private http: HttpClient) {}

  /**
   * Fetches all grievances for the logged-in organization.
   * Corresponds to: @GetMapping("/all") in SalarySlipGrievanceController
   */
  getGrievancesForMyOrg(): Observable<Grievance[]> {
    return this.http.get<Grievance[]>(`${this.apiUrl}/all`);
  }

  /**
   * Resolves or rejects a specific grievance.
   * Corresponds to: @PutMapping("/resolve/{grievanceId}") in SalarySlipGrievanceController
   */
  resolveGrievance(grievanceId: number, payload: ResolveGrievanceRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/resolve/${grievanceId}`, payload);
  }
}