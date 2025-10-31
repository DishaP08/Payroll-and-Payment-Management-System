import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms'; // Import reactive forms
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field'; // Import form field
import { MatSelectModule } from '@angular/material/select'; // Import select
import { MatInputModule } from '@angular/material/input'; // Import input
import { SalarySlipService } from '../../../core/services/salary-slip.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SalarySlip } from '../../../core/models/salary-slip.models';
import { MatCardModule } from '@angular/material/card';
@Component({
  selector: 'app-salary-slips',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatCardModule
  ],
  templateUrl: './salary-slips.component.html',
  styleUrls: ['./salary-slips.component.css']
})
export class SalarySlipsComponent implements OnInit {
  displayedColumns: string[] = ['period', 'status', 'actions'];
  
  // Data sources
  public allSlips: SalarySlip[] = []; // Stores the master list of all slips
  filteredDataSource: SalarySlip[] = []; // The data source the table will actually use

  isLoading = true;
  isDownloading: { [slipId: number]: boolean } = {};
  
  // --- NEW ---
  filterForm: FormGroup;
  availableYears: number[] = [];
  months = [
    { value: 1, viewValue: 'January' }, { value: 2, viewValue: 'February' }, { value: 3, viewValue: 'March' },
    { value: 4, viewValue: 'April' }, { value: 5, viewValue: 'May' }, { value: 6, viewValue: 'June' },
    { value: 7, viewValue: 'July' }, { value: 8, viewValue: 'August' }, { value: 9, viewValue: 'September' },
    { value: 10, viewValue: 'October' }, { value: 11, viewValue: 'November' }, { value: 12, viewValue: 'December' },
  ];
  // --- END NEW ---

  constructor(
    private salarySlipService: SalarySlipService,
    private notificationService: NotificationService,
    private fb: FormBuilder // Inject FormBuilder
  ) {
    // --- NEW ---
    this.filterForm = this.fb.group({
      year: [null],
      month: [null]
    });
  }

  ngOnInit(): void {
    this.loadSlips();

    // --- NEW ---
    // Listen for changes in the filter form and apply the filter
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilter();
    });
  }

  loadSlips(): void {
    this.isLoading = true;
    this.salarySlipService.getMySalarySlips().subscribe({
      next: (data) => {
        this.allSlips = data.sort((a, b) => b.year - a.year || b.month - a.month);
        this.filteredDataSource = this.allSlips; // Initially, show all slips
        
        // --- NEW: Populate the year filter dropdown ---
        this.availableYears = [...new Set(this.allSlips.map(slip => slip.year))];
        
        this.isLoading = false;
      },
      error: (err) => {
        this.notificationService.showError(err.error?.message || 'Failed to load salary slips.');
        this.isLoading = false;
      }
    });
  }

  // --- NEW ---
  applyFilter(): void {
    const { year, month } = this.filterForm.value;
    let filteredData = this.allSlips;

    if (year) {
      filteredData = filteredData.filter(slip => slip.year === year);
    }
    if (month) {
      filteredData = filteredData.filter(slip => slip.month === month);
    }

    this.filteredDataSource = filteredData;
  }

  // --- NEW ---
  clearFilters(): void {
    this.filterForm.reset();
    this.filteredDataSource = this.allSlips; // Reset table to show all data
  }

  // viewSlip method remains the same...
  viewSlip(slip: SalarySlip): void {
    this.isDownloading[slip.slipId] = true;
    this.salarySlipService.getSlipFile(slip.month, slip.year).subscribe({
      next: (blob: Blob) => {
        const fileURL = URL.createObjectURL(blob);
        window.open(fileURL, '_blank');
        this.isDownloading[slip.slipId] = false;
      },
      error: (err) => {
        console.error("Failed to download slip:", err);
        this.notificationService.showError('Could not download the salary slip. Please try again.');
        this.isDownloading[slip.slipId] = false;
      }
    });
  }

  getMonthName(monthNumber: number): string {
    return this.months.find(m => m.value === monthNumber)?.viewValue || '';
  }
}