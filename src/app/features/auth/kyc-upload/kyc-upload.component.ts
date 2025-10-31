import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-kyc-upload',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule],
  templateUrl: './kyc-upload.component.html',
  styleUrls: ['./kyc-upload.component.css']
})
export class KycUploadComponent {
  kycForm: FormGroup;
  selectedFile: File | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {
    this.kycForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      token: ['', Validators.required],
      kycDoc: [null, Validators.required]
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.selectedFile = input.files[0];
      this.kycForm.patchValue({ kycDoc: this.selectedFile });
    } else {
      this.selectedFile = null;
      this.kycForm.patchValue({ kycDoc: null });
    }
  }

  onSubmit(): void {
    if (this.kycForm.invalid || !this.selectedFile) {
      this.notificationService.showError('Please fill in all fields and choose a file.');
      return;
    }

    const formData = new FormData();
    formData.append('kycDoc', this.selectedFile);
    formData.append('email', this.kycForm.get('email')?.value);
    formData.append('token', this.kycForm.get('token')?.value);
    formData.append('password', this.kycForm.get('password')?.value);

    // --- DEBUGGING ---
    console.log("Submitting KYC FormData. Here are the values:");
    formData.forEach((value, key) => {
      console.log(`- ${key}:`, value);
    });
    // --- END DEBUGGING ---

    this.authService.uploadKyc(formData).subscribe({
      next: (response) => {
        console.log("✅ KYC upload successful! Backend response:", response);
        this.notificationService.showSuccess('KYC uploaded! Your application is under review by the bank.');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        // --- THIS IS THE KEY ---
        console.error("❌ KYC upload failed! Full error object:", err);
        const errorMessage = err.error?.message || err.message || 'An unknown error occurred during KYC upload.';
        this.notificationService.showError(errorMessage);
        // --- END KEY ---
      }
    });
  }
}