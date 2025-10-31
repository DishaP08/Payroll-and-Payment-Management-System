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
import { OrgAdminClientService } from '../../../core/services/org-admin-client.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Client } from '../../../core/models/client.models';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDialogModule, MatFormFieldModule, MatInputModule ],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.css']
})
export class ClientsComponent implements OnInit {
  @ViewChild('clientDialogTemplate') clientDialogTemplate!: TemplateRef<any>;
  
  displayedColumns: string[] = ['clientName', 'companyName', 'email', 'contactNumber'];
  dataSource: Client[] = [];
  isLoading = true;
  clientForm: FormGroup;

  constructor(
    private clientService: OrgAdminClientService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.clientForm = this.fb.group({
      clientName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      contactNumber:  ['',Validators.required, Validators.pattern(/^[0-9]{10}$/)],
      companyName: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void { this.loadClients(); }

  loadClients(): void {
    this.isLoading = true;
    this.clientService.getClientsForMyOrg().subscribe({
      next: (data) => { this.dataSource = data; this.isLoading = false; },
      error: () => { this.notificationService.showError('Failed to load clients.'); this.isLoading = false; }
    });
  }

  openAddClientDialog(): void {
    this.clientForm.reset();
    this.dialog.open(this.clientDialogTemplate, { width: '500px' }).afterClosed().subscribe(result => {
      if (result) {
        this.clientService.registerClient(this.clientForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Client registered successfully.');
            this.loadClients();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to register client.')
        });
      }
    });
  }
}