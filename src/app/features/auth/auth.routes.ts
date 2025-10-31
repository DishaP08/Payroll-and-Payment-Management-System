import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { KycUploadComponent } from './kyc-upload/kyc-upload.component';

export const AUTH_ROUTES: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'kyc', component: KycUploadComponent }, // The path being navigated to
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];



