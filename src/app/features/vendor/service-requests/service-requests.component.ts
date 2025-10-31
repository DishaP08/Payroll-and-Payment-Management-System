import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { VendorService } from '../../../core/services/vendor.service';
import { NotificationService } from '../../../core/services/notification.service';
import { VendorProject } from '../../../core/models/project.models';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component'; 

@Component({
  selector: 'app-service-requests',
  standalone: true,
  imports: [ CommonModule, MatTableModule, MatProgressSpinnerModule, MatChipsModule, MatIconModule,MatButtonModule ],
  templateUrl: './service-requests.component.html',
  styleUrls: ['./service-requests.component.css']
})
export class ServiceRequestsComponent implements OnInit {
  displayedColumns: string[] = ['projectName', 'organizationName', 'description', 'status','actions'];
  dataSource: VendorProject[] = [];
  isLoading = true;

  constructor(
    private vendorService: VendorService,
    private notificationService: NotificationService,
     private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
  this.isLoading = true;
  console.log("Vendor is trying to fetch service requests from /api/projects/vendor/vendor..."); // Be specific
  this.vendorService.getMyServiceRequests().subscribe({
    next: (data) => {
      // console.log("✅ SUCCESS: Fetched service requests for vendor:", data);
      // this.dataSource = data;
      // this.isLoading = false;
      this.dataSource = data.sort((a, b) => (a.status === 'REQUESTED' ? -1 : 1) - (b.status === 'REQUESTED' ? -1 : 1));
        this.isLoading = false;
    },
    error: (err) => {
      console.error("❌ ERROR: Failed to fetch service requests:", err);
      this.notificationService.showError('Could not load service requests. Check console for details.');
      this.isLoading = false;
    }
  });
}

 handleAction(request: VendorProject, action: 'approve' | 'reject'): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `${action.charAt(0).toUpperCase() + action.slice(1)} Request`,
        message: `Are you sure you want to ${action} the service request "${request.projectName}"?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const action$ = action === 'approve'
          ? this.vendorService.approveServiceRequest(request.projectId)
          : this.vendorService.rejectServiceRequest(request.projectId);
        
        action$.subscribe({
          next: () => {
            this.notificationService.showSuccess(`Request has been ${action}d.`);
            this.loadRequests(); // Refresh the data
          },
          error: (err) => this.notificationService.showError(err.error?.message || `Failed to ${action} request.`)
        });
      }
    });
  }

  // Helper for status chip colors
  getStatusColor(status: string): string {
    switch(status) {
      case 'REQUESTED': return 'accent';
      case 'ACCEPTED': return 'primary';
      case 'REJECTED': return 'warn';
      default: return '';
    }
  }
}