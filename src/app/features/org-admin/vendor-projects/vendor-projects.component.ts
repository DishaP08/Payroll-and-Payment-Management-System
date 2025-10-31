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
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { OrgAdminVendorService } from '../../../core/services/org-admin-vendor.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Vendor } from '../../../core/models/vendor.models';
import { VendorProject } from '../../../core/models/project.models';

@Component({
  selector: 'app-vendor-projects',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule ],
  templateUrl: './vendor-projects.component.html',
  styleUrls: ['./vendor-projects.component.css']
})
export class VendorProjectsComponent implements OnInit {
  @ViewChild('projectDialogTemplate') projectDialogTemplate!: TemplateRef<any>;

  displayedColumns: string[] = ['projectName', 'vendorName', 'description', 'status'];
  dataSource: VendorProject[] = [];
  isLoading = true;
  
  projectForm: FormGroup;
  vendors: Vendor[] = [];

  constructor(
    private vendorService: OrgAdminVendorService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.projectForm = this.fb.group({
      projectName: ['', Validators.required],
      description: ['', Validators.required],
      vendorId: ['', Validators.required],
    });
  }

  ngOnInit(): void { this.loadServiceRequests(); }

  loadServiceRequests(): void {
    this.isLoading = true;
    this.vendorService.getServiceRequestsForMyOrg().subscribe({
      next: (data) => { this.dataSource = data; this.isLoading = false; },
      error: () => { this.notificationService.showError('Failed to load service requests.'); this.isLoading = false; }
    });
  }

  openCreateRequestDialog(): void {
    this.projectForm.reset();
    // Load vendors for the dropdown
    this.vendorService.getVendorsForMyOrg().subscribe(vendors => this.vendors = vendors);
    
    this.dialog.open(this.projectDialogTemplate, {width: '500px'}).afterClosed().subscribe(result => {
      if (result) {
        this.vendorService.createServiceRequest(this.projectForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Service request sent to vendor.');
            this.loadServiceRequests();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to send request.')
        });
      }
    });
  }
  getStatusColor(status: string): string {
  switch(status) {
    case 'REQUESTED': return 'accent';
    case 'ACCEPTED': return 'primary';
    case 'REJECTED': return 'warn';
    default: return '';
  }
}
}