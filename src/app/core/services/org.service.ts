import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Department, CreateDepartmentRequest } from '../models/department.models';
import { JobRole } from '../models/role.models';

@Injectable({ providedIn: 'root' })
export class OrgService {
  private deptApiUrl = `${environment.apiUrl}/departments`;
  private roleApiUrl = `${environment.apiUrl}/roles`;

  constructor(private http: HttpClient) {}

  // Departments
  getDepartments(): Observable<Department[]> {
    return this.http.get<Department[]>(`${this.deptApiUrl}/my-departments`);
  }

  createDepartment(data: CreateDepartmentRequest): Observable<Department> {
    return this.http.post<Department>(this.deptApiUrl, data);
  }

  // Roles
  getRolesByDepartment(deptId: number): Observable<JobRole[]> {
    return this.http.get<JobRole[]>(`${this.roleApiUrl}/dept/${deptId}`);
  }
  
  createRole(data: any): Observable<JobRole> {
    return this.http.post<JobRole>(this.roleApiUrl, data);
  }
}