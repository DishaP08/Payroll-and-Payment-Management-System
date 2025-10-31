import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SalarySlip } from '../models/salary-slip.models';

@Injectable({ providedIn: 'root' })
export class SalarySlipService {
  private apiUrl = `${environment.apiUrl}/slips`;

  constructor(private http: HttpClient) {}

  /**
   * Fetches the salary slips list for the currently logged-in employee.
   */
  getMySalarySlips(): Observable<SalarySlip[]> {
    return this.http.get<SalarySlip[]>(`${this.apiUrl}/my`);
  }

  /**
   * Fetches a single salary slip PDF as a Blob.
   * HttpClient is used here, so the JWT interceptor will run.
   */
  getSlipFile(month: number, year: number): Observable<Blob> {
    const url = `${this.apiUrl}/my-slip/${month}/${year}`;
    // We ask for the response as a binary 'blob' of data, which represents the file
    return this.http.get(url, { responseType: 'blob' });
  }
}