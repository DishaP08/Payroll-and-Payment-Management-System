import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Client } from '../models/client.models'; // Assuming Client model exists

@Injectable({ providedIn: 'root' })
export class OrgAdminClientService {
  private apiUrl = `${environment.apiUrl}/clients`;
  constructor(private http: HttpClient) {}
  
  getClientsForMyOrg(): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.apiUrl}/organization`);
  }
  
  registerClient(data: any): Observable<Client> {
    return this.http.post<Client>(`${this.apiUrl}/register`, data);
  }
}