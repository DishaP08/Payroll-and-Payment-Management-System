import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginResponse, RegisterOrganizationRequest, RegisterOrganizationResponse } from '../models/auth.models';

// This is the data coming from the login form with the dropdown
interface LoginCredentials {
  email: string;
  password: string;
  role: string;
  recaptcha: string; 
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private _isLoggedIn$ = new BehaviorSubject<boolean>(!!this.getToken());
  private _userRole$ = new BehaviorSubject<string | null>(this.getRole());

  isLoggedIn$ = this._isLoggedIn$.asObservable();
  userRole$ = this._userRole$.asObservable();
  
  constructor(private http: HttpClient, private router: Router) {}

  // // --- THIS IS THE CORRECTED LOGIN METHOD ---
  // login(credentials: LoginCredentials): Observable<LoginResponse> {
  //   let loginUrl: string;

  //   // This switch statement correctly routes the request based on the user's selection
  //   switch (credentials.role) {
  //     case 'EMPLOYEE':
  //       loginUrl = `${this.apiUrl}/auth/login-employee`;
  //       break;
      
  //     case 'CLIENT':
  //       loginUrl = `${this.apiUrl}/auth/login-client`; // Assumes backend endpoint exists
  //       break;

  //     case 'VENDOR':
  //       loginUrl = `${this.apiUrl}/auth/login-vendor`; // Assumes backend endpoint exists
  //       break;
      
  //     // Default case handles both ORG_ADMIN and BANK_ADMIN
  //     case 'ORG_ADMIN':
  //     case 'BANK_ADMIN':
  //     default:
  //       loginUrl = `${this.apiUrl}/auth/login`;
  //       break;
  //   }

  //   // Prepare the payload (without captcha, as the backend doesn't handle it yet)
  //   const payload = {
  //     email: credentials.email,
  //     password: credentials.password
  //   };

  //   console.log(`Submitting login to specific endpoint: ${loginUrl}`);

  //   return this.http.post<LoginResponse>(loginUrl, payload).pipe(
  //     tap(response => {
  //       this.handleAuthentication(response.token, response.role);
  //     })
  //   );
  // }
  // ... inside AuthService class ...

  // --- THIS IS THE CORRECTED LOGIN METHOD ---
  login(credentials: LoginCredentials): Observable<LoginResponse> {
    let loginUrl: string;

    // This switch statement correctly routes the request based on the user's selection
    switch (credentials.role) {
      case 'EMPLOYEE':
        loginUrl = `${this.apiUrl}/auth/login-employee`;
        break;
      
      case 'CLIENT':
        loginUrl = `${this.apiUrl}/auth/login-client`;
        break;

      case 'VENDOR':
        loginUrl = `${this.apiUrl}/auth/login-vendor`;
        break;
      
      // --- THE FIX: Make ORG_ADMIN and BANK_ADMIN use the same endpoint explicitly ---
      // We no longer rely on a fall-through.
      case 'ORG_ADMIN':
      case 'BANK_ADMIN':
        loginUrl = `${this.apiUrl}/auth/login`;
        break;

      // The default case now acts as a safety net, which shouldn't be hit
      // with the current dropdown options.
      default:
        // You can throw an error or default to a standard login
        console.error('Unknown role selected in login form:', credentials.role);
        loginUrl = `${this.apiUrl}/auth/login`; // Fallback to the admin login
        break;
    }

    const payload = {
      email: credentials.email,
      password: credentials.password
    };

    console.log(`Submitting login for role [${credentials.role}] to endpoint: ${loginUrl}`);

    return this.http.post<LoginResponse>(loginUrl, payload).pipe(
      tap(response => {
        // --- SECONDARY FIX: Verify the role returned by the backend matches the selection ---
        // This prevents a Bank Admin from logging in if they selected "Organization Admin"
        
        // The role from the dropdown (e.g., 'BANK_ADMIN')
        const expectedRole = credentials.role; 
        
        // The role from the JWT token (e.g., 'ROLE_BANK_ADMIN')
        const actualRole = response.role; 

        // Check if the actual role (from the token) contains the expected role (from the dropdown)
        if (!actualRole.includes(expectedRole)) {
            // If they don't match, we throw an error to stop the login process.
            throw new Error(`Role mismatch: You tried to log in as ${expectedRole}, but your account role is ${actualRole}.`);
        }

        this.handleAuthentication(response.token, response.role);
      })
    );
  }

  // --- Other methods remain the same ---
  register(data: RegisterOrganizationRequest): Observable<RegisterOrganizationResponse> {
    return this.http.post<RegisterOrganizationResponse>(`${this.apiUrl}/auth/register`, data);
  }

  uploadKyc(data: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/organizations/kyc`, data);
  }

  private handleAuthentication(token: string, role: string): void {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userRole', role);
    this._isLoggedIn$.next(true);
    this._userRole$.next(role);
    this.navigateToDashboard(role);
  }

  logout(): void {
    localStorage.clear();
    this._isLoggedIn$.next(false);
    this._userRole$.next(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  getRole(): string | null {
    return localStorage.getItem('userRole');
  }

  private navigateToDashboard(role: string): void {
    let route = '/auth/login';
    if (role.includes('BANK_ADMIN')) route = '/bank-admin/dashboard';
    else if (role.includes('ORG_ADMIN')) route = '/org-admin/dashboard';
    else if (role.includes('EMPLOYEE')) route = '/employee/dashboard';
    else if (role.includes('CLIENT')) route = '/client/dashboard';
    else if (role.includes('VENDOR')) route = '/vendor/dashboard';
    this.router.navigate([route]);
  }
}