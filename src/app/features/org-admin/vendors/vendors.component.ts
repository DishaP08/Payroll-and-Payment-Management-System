import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { OrgAdminVendorService } from '../../../core/services/org-admin-vendor.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Vendor } from '../../../core/models/vendor.models';

@Component({
  selector: 'app-vendors',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule ],
  templateUrl: './vendors.component.html',
  styleUrls: ['./vendors.component.css']
})
export class VendorsComponent implements OnInit {
  @ViewChild('vendorDialogTemplate') vendorDialogTemplate!: TemplateRef<any>;
  
  displayedColumns: string[] = ['vendorName', 'vendorEmail', 'serviceType'];
  dataSource: Vendor[] = [];
  isLoading = true;
  vendorForm: FormGroup;

  constructor(
    private vendorService: OrgAdminVendorService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.vendorForm = this.fb.group({
      vendorName: ['', Validators.required],
      vendorEmail: ['', [Validators.required, Validators.email]],
      serviceType: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void { this.loadVendors(); }

  loadVendors(): void {
    this.isLoading = true;
    this.vendorService.getVendorsForMyOrg().subscribe({
      next: (data) => { this.dataSource = data; this.isLoading = false; },
      error: () => { this.notificationService.showError('Failed to load vendors.'); this.isLoading = false; }
    });
  }

  openAddVendorDialog(): void {
    this.vendorForm.reset();
    this.dialog.open(this.vendorDialogTemplate, { width: '500px' }).afterClosed().subscribe(result => {
      if (result) {
        this.vendorService.registerVendor(this.vendorForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Vendor registered successfully.');
            this.loadVendors();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to register vendor.')
        });
      }
    });
  }
}