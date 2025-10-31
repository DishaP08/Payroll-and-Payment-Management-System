import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ClientService } from '../../../core/services/client.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Project } from '../../../core/models/project.models';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, 
    MatChipsModule, MatDialogModule, MatFormFieldModule, MatInputModule
  ],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css']
})
export class ProjectsComponent implements OnInit {
  @ViewChild('projectDialogTemplate') projectDialogTemplate!: TemplateRef<any>;

  displayedColumns: string[] = ['projectTitle', 'estimatedAmount', 'status', 'createdAt'];
  dataSource: Project[] = [];
  isLoading = true;
  projectForm: FormGroup;

  constructor(
    private clientService: ClientService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.projectForm = this.fb.group({
      projectTitle: ['', Validators.required],
      description: ['', Validators.required],
      estimatedAmount: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void { this.loadProjects(); }

  loadProjects(): void {
    this.isLoading = true;
    this.clientService.getMyProjects().subscribe({
      next: (data) => { this.dataSource = data; this.isLoading = false; },
      error: () => { this.notificationService.showError('Failed to load projects.'); this.isLoading = false; }
    });
  }

  openAddProjectDialog(): void {
    this.projectForm.reset();
    this.dialog.open(this.projectDialogTemplate).afterClosed().subscribe(result => {
      if (result) {
        this.clientService.createProject(this.projectForm.value).subscribe({
          next: () => {
            this.notificationService.showSuccess('Project submitted successfully.');
            this.loadProjects();
          },
          error: (err) => this.notificationService.showError(err.error?.message || 'Failed to submit project.')
        });
      }
    });
  }

  getStatusColor = (status: string) => status === 'PENDING' ? 'accent' : 'primary';
}