import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MarkAttendanceRequest {
  empId: number;
  month: number;
  year: number;
  totalHoursWorked: number;
}

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private apiUrl = `${environment.apiUrl}/work-records`;

  constructor(private http: HttpClient) {}

  /**
   * Submits the monthly work hours for a specific employee.
   * Corresponds to: @PostMapping("/mark") in WorkRecordController
   */
  markMonthlyHours(data: MarkAttendanceRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/mark`, data);
  }
}