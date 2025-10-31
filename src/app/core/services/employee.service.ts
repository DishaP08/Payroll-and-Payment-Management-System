// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { environment } from '../../../environments/environment';
// import { Employee } from '../models/employee.models';

// @Injectable({ providedIn: 'root' })
// export class EmployeeService {
//   private apiUrl = `${environment.apiUrl}/employees`;

//   constructor(private http: HttpClient) {}

//   getEmployees(): Observable<Employee[]> {
//     return this.http.get<Employee[]>(`${this.apiUrl}/my-org`);
//   }

//   createEmployee(formData: FormData): Observable<Employee> {
//     return this.http.post<Employee>(this.apiUrl, formData);
//   }
// }

// import { Injectable } from '@angular/core';
// import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { environment } from '../../../environments/environment';
// import { Employee } from '../models/employee.models';

// @Injectable({ providedIn: 'root' })
// export class EmployeeService {
//   private apiUrl = `${environment.apiUrl}/employees`;

//   constructor(private http: HttpClient) {}

//   private getAuthHeaders(): HttpHeaders {
//     const token = localStorage.getItem('token'); // or wherever you store JWT
//     return new HttpHeaders({ Authorization: `Bearer ${token}` });
//   }

//   getEmployees(): Observable<Employee[]> {
//     return this.http.get<Employee[]>(`${this.apiUrl}/my-org`, {
//       headers: this.getAuthHeaders()
//     });
//   }

//   createEmployee(formData: FormData): Observable<Employee> {
//     return this.http.post<Employee>(this.apiUrl, formData, {
//       headers: this.getAuthHeaders()
//     });
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Employee } from '../models/employee.models';
import { BulkEmployeeResponse } from '../../features/org-admin/bulk-upload/bulk-upload.component';
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private apiUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) {}

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}/my-org`);
  }

  createEmployee(formData: FormData): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, formData);
  }

  deleteEmployee(empId: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${empId}`);
}
bulkUpload(formData: FormData): Observable<BulkEmployeeResponse[]> {
    return this.http.post<BulkEmployeeResponse[]>(`${this.apiUrl}/bulk`, formData);
  }
}
