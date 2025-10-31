import { Component, NgZone } from '@angular/core'; // <-- Import NgZone
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { NgxCaptchaModule } from 'ngx-captcha';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { RegisterOrganizationResponse } from '../../../core/models/auth.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, NgxCaptchaModule ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  siteKey = environment.recaptcha.siteKey;
  registerForm = this.fb.group({
    orgname: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    recaptcha: ['', Validators.required]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router,
    private zone: NgZone // <-- Inject NgZone
  ) {}

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.notificationService.showError("Please ensure all fields are filled correctly.");
      return;
    }

    const { orgname, email, password, recaptcha } = this.registerForm.value;
    const payload = { orgname: orgname!, email: email!, password: password!, recaptchaToken: recaptcha! };

    console.log("Submitting registration...", payload);

    this.authService.register(payload).subscribe({
      next: (response: RegisterOrganizationResponse) => {
        console.log("✅ Registration API call successful. Response:", response);
        console.log("🔑 KYC TOKEN:", response.token); 

        this.notificationService.showSuccess('Registration successful! Redirecting to KYC page...');
        
        // --- THE ROBUST FIX ---
        // Use NgZone to ensure the navigation runs inside Angular's change detection cycle.
        this.zone.run(() => {
          console.log("Attempting to navigate to /auth/kyc...");
          this.router.navigate(['/auth/kyc']);
        });
      },
      error: (err) => {
        console.error("❌ Registration API call failed!", err);
        const errorMessage = err.error?.message || 'An unknown registration error occurred.';
        this.notificationService.showError(errorMessage);
      }
    });
  }
}