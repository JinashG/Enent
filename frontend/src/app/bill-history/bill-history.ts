import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Bill } from '../models/models';

@Component({
  selector: 'app-bill-history',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './bill-history.html',
  styleUrl: './bill-history.css',
})
export class BillHistory implements OnInit {
  bills: Bill[] = [];
  filteredBills: Bill[] = [];

  // Metrics
  totalBillsCount = 0;
  totalPaidAmount = 0;
  averageMonthlyBill = 0;
  outstandingAmount = 0;

  // Filters
  selectedPeriod: string = '6';
  selectedStatus: string = 'all';

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadBills();
  }

  loadBills(): void {
    const activeConsumerNo = localStorage.getItem('selectedConsumerNo');
    if (!activeConsumerNo) return;

    this.apiService.getBillsByConsumerNo(activeConsumerNo).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.bills = res.data.sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime());
          this.applyFilters();
          this.calculateMetrics();
          this.cdr.detectChanges();
        } else {
          this.bills = [];
          this.applyFilters();
          this.calculateMetrics();
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.bills = [];
        this.applyFilters();
        this.calculateMetrics();
        this.cdr.detectChanges();
      }
    });
  }

  calculateMetrics(): void {
    this.totalBillsCount = this.bills.length;
    this.totalPaidAmount = this.bills
      .filter(b => b.status === 'Paid')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    // Average of last 12 bills
    const last12 = this.bills.slice(0, 12);
    this.averageMonthlyBill = last12.length > 0
      ? last12.reduce((sum, b) => sum + b.totalAmount, 0) / last12.length
      : 0;

    this.outstandingAmount = this.bills
      .filter(b => b.status === 'Unpaid')
      .reduce((sum, b) => sum + b.totalAmount, 0);
  }

  applyFilters(): void {
    let temp = [...this.bills];

    // Status Filter
    if (this.selectedStatus !== 'all') {
      temp = temp.filter(b => b.status === this.selectedStatus);
    }

    // Period Filter
    if (this.selectedPeriod !== 'all') {
      const months = parseInt(this.selectedPeriod, 10);
      const cutoffDate = new Date();
      cutoffDate.setMonth(cutoffDate.getMonth() - months);

      temp = temp.filter(b => new Date(b.billDate) >= cutoffDate);
    }

    this.filteredBills = temp;
  }

  onPeriodChange(period: string): void {
    this.selectedPeriod = period;
    this.applyFilters();
  }

  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.applyFilters();
  }
}
