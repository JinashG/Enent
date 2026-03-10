import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Complaint, User, Consumer, Bill } from '../models/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {
  totalConsumers = 0;
  totalRevenue = 0;
  pendingComplaintsCount = 0;
  unpaidBillsCount = 0;

  lastSyncTime: Date = new Date();

  // UI State
  activeTab: string = 'overview';

  // Data arrays
  complaints: Complaint[] = [];
  unpaidBills: Bill[] = [];
  users: User[] = [];
  consumers: Consumer[] = [];
  allConsumers: Consumer[] = [];
  paidBills: Bill[] = [];

  // Bill Generate Form
  billForm!: FormGroup;
  isSubmittingBill = false;
  billMessage = '';

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (!this.authService.currentUserValue || this.authService.currentUserValue.userType !== 'admin') {
      this.router.navigate(['/login']);
      return;
    }

    // Initialize Bill Form
    this.billForm = this.fb.group({
      userId: ['', Validators.required],
      consumerNo: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]],
      billingPeriod: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{4}$/)]],
      dueDate: ['', Validators.required]
    });

    // Listen for user dropdown changes to auto-populate relative consumer numbers
    this.billForm.get('userId')?.valueChanges.subscribe(userId => {
      if (userId) {
        this.apiService.getConsumersByUser(userId).subscribe(res => {
          if (res.success && res.data) {
            this.consumers = res.data;
          } else {
            this.consumers = [];
          }
          this.cdr.detectChanges();
        });
      } else {
        this.consumers = [];
        this.cdr.detectChanges();
      }
    });

    this.refreshData();
  }

  refreshData(): void {
    this.lastSyncTime = new Date();

    // Fetch All Users
    this.apiService.getUsers().subscribe(res => {
      if (res.success && res.data) {
        this.users = res.data.filter(u => u.userType !== 'admin');
        this.cdr.detectChanges();
      }
    });

    // Fetch Consumers for metrics
    this.apiService.getConsumers().subscribe(res => {
      if (res.success && res.data) {
        this.allConsumers = res.data;
        this.totalConsumers = res.data.length;
        this.cdr.detectChanges();
      }
    });

    // Fetch Bills for metrics and unpaid list
    this.apiService.getBills().subscribe(res => {
      if (res.success && res.data) {
        this.paidBills = res.data.filter(b => b.status === 'Paid');
        this.totalRevenue = this.paidBills.reduce((sum, b) => sum + b.totalAmount, 0);

        this.unpaidBills = res.data.filter(b => b.status === 'Unpaid');
        this.unpaidBillsCount = this.unpaidBills.length;
        this.cdr.detectChanges();
      }
    });

    // Fetch Complaints for table and metrics
    this.apiService.getComplaints().subscribe(res => {
      if (res.success && res.data) {
        this.complaints = res.data;
        this.pendingComplaintsCount = this.complaints.filter(c => c.status !== 'Resolved').length;
        this.cdr.detectChanges();
      }
    });
  }

  switchTab(tab: string): void {
    this.activeTab = tab;
    this.cdr.detectChanges();
  }

  updateComplaintStatus(complaintId: number | undefined, status: string): void {
    if (!complaintId) return;
    this.apiService.updateComplaintStatus(complaintId, status, 'Status updated by Admin').subscribe(res => {
      if (res.success) {
        this.refreshData(); // Refresh list to reflect changes visually
      }
    });
  }

  onGenerateBill(): void {
    if (this.billForm.invalid) {
      this.billForm.markAllAsTouched();
      return;
    }

    this.isSubmittingBill = true;
    this.billMessage = '';

    const formVals = this.billForm.value;
    const newBill: Bill = {
      billId: 'MBILL' + Date.now().toString().slice(-6),
      consumerNo: formVals.consumerNo,
      billingPeriod: formVals.billingPeriod,
      billDate: new Date().toISOString().split('T')[0],
      dueDate: formVals.dueDate,
      disconnectionDate: new Date(new Date(formVals.dueDate).getTime() + (10 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
      amount: formVals.amount,
      lateFee: 0,
      totalAmount: formVals.amount,
      status: 'Unpaid'
    };

    this.apiService.createBill(newBill).subscribe({
      next: (res) => {
        this.isSubmittingBill = false;
        if (res.success) {
          this.billMessage = 'Bill assigned successfully!';
          this.billForm.reset();
          this.consumers = []; // clear dropdown options
          this.refreshData();
        } else {
          this.billMessage = 'Failed to create bill: ' + res.message;
        }
      },
      error: (err) => {
        this.isSubmittingBill = false;
        this.billMessage = 'Error connecting to backend.';
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
