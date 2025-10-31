import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Grievance, GrievanceRequest } from '../models/grievance.models';

@Injectable({ providedIn: 'root' })
export class GrievanceService {
  private apiUrl = `${environment.apiUrl}/grievances`;

  constructor(private http: HttpClient) {}

  /**
   * Fetches all grievances for the currently logged-in employee.
   */
  getMyGrievances(): Observable<Grievance[]> {
    return this.http.get<Grievance[]>(`${this.apiUrl}/my`);
  }

  /**
   * Submits a new grievance request.
   */
  raiseGrievance(request: GrievanceRequest): Observable<Grievance> {
    return this.http.post<Grievance>(`${this.apiUrl}/raise`, request);
  }
}