import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { Bill } from '../models/models';

@Component({
  selector: 'app-pay-bill',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './pay-bill.html',
  styleUrl: './pay-bill.css',
})
export class PayBill implements OnInit {
  unpaidBills: Bill[] = [];
  selectedBillIds: Set<number> = new Set();

  // Manual Bill Generation
  showManualBillForm = false;
  manualBillAmount = 0;
  manualBillingDate = '';
  tempManualBillId = '';
  consumerAddress = '';
  todayStr = new Date().toISOString().split('T')[0];

  // Metrics
  totalOutstanding = 0;
  selectedAmount = 0;
  nextDueDate: Date | null = null;

  // Payment State
  showPaymentGateway = false;
  paymentMethods = ['UPI', 'Card', 'Net Banking', 'Wallet'];
  selectedPaymentMethod = 'UPI';
  isProcessing = false;
  paymentSuccess = false;

  constructor(private apiService: ApiService, private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.tempManualBillId = 'MBILL-' + Math.floor(10000 + Math.random() * 90000);
    this.loadConsumerDetails();
    this.loadUnpaidBills();
  }

  loadConsumerDetails(): void {
    const activeConsumerNo = localStorage.getItem('selectedConsumerNo');
    if (activeConsumerNo) {
      this.apiService.getConsumerByNo(activeConsumerNo).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.consumerAddress = res.data.address;
            this.cdr.detectChanges();
          }
        }
      });
    }
  }

  loadUnpaidBills(): void {
    const activeConsumerNo = localStorage.getItem('selectedConsumerNo');
    if (!activeConsumerNo) return;

    this.apiService.getUnpaidBillsByConsumerNo(activeConsumerNo).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          console.log('[DEBUG] Fetched bills from API:', res.data);
          this.unpaidBills = res.data.sort((a, b) => {
            const timeA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
            const timeB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
            return timeA - timeB;
          });
          this.calculateMetrics();
          this.cdr.detectChanges();
        } else {
          this.unpaidBills = [];
          console.log('[DEBUG] No bills found or success is false.');
          this.calculateMetrics();
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('[DEBUG] Failed to load bills:', err);
        this.unpaidBills = [];
        this.calculateMetrics();
        this.cdr.detectChanges();
      }
    });
  }

  calculateMetrics(): void {
    this.totalOutstanding = this.unpaidBills.reduce((sum, b) => sum + b.totalAmount, 0);

    // Nearest due date
    if (this.unpaidBills.length > 0) {
      this.nextDueDate = new Date(this.unpaidBills[0].dueDate);
    } else {
      this.nextDueDate = null;
    }

    this.updateSelectedAmount();
  }

  updateSelectedAmount(): void {
    this.selectedAmount = this.unpaidBills
      .filter(b => b.id && this.selectedBillIds.has(b.id))
      .reduce((sum, b) => sum + b.totalAmount, 0);
  }

  toggleSelection(billId: number | undefined): void {
    if (!billId) return;
    if (this.selectedBillIds.has(billId)) {
      this.selectedBillIds.delete(billId);
    } else {
      this.selectedBillIds.add(billId);
    }
    this.updateSelectedAmount();
  }

  toggleAll(event: any): void {
    const isChecked = event.target.checked;
    if (isChecked) {
      this.unpaidBills.forEach(b => {
        if (b.id) this.selectedBillIds.add(b.id);
      });
    } else {
      this.selectedBillIds.clear();
    }
    this.updateSelectedAmount();
  }

  isAllSelected(): boolean {
    return this.unpaidBills.length > 0 && this.selectedBillIds.size === this.unpaidBills.length;
  }

  setPaymentMethod(method: string): void {
    this.selectedPaymentMethod = method;
  }

  payBills(): void {
    if (this.selectedBillIds.size === 0) return;

    this.isProcessing = true;

    const billIdsArray = Array.from(this.selectedBillIds);
    const reference = 'TXN' + Date.now();

    if (billIdsArray.length === 1) {
      this.apiService.payBill(billIdsArray[0], this.selectedPaymentMethod, reference).subscribe({
        next: (res) => this.handlePaymentSuccess(),
        error: () => { this.isProcessing = false; alert('Payment Failed'); }
      });
    } else {
      this.apiService.payMultipleBills(billIdsArray, this.selectedPaymentMethod, reference).subscribe({
        next: (res) => this.handlePaymentSuccess(),
        error: () => { this.isProcessing = false; alert('Payment Failed'); }
      });
    }
  }

  handlePaymentSuccess() {
    this.isProcessing = false;
    this.paymentSuccess = true;
    setTimeout(() => {
      this.router.navigate(['/bill-history']);
    }, 2000);
  }

  createManualBill() {
    if (this.manualBillAmount <= 0 || !this.manualBillingDate) return;
    const activeConsumerNo = localStorage.getItem('selectedConsumerNo');
    if (!activeConsumerNo) return;

    const dateObj = new Date(this.manualBillingDate);
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const periodStr = `${month}/${dateObj.getFullYear()}`;

    const newBill: Bill = {
      billId: this.tempManualBillId,
      consumerNo: activeConsumerNo,
      billingPeriod: periodStr,
      billDate: this.manualBillingDate,
      dueDate: new Date(dateObj.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      disconnectionDate: new Date(dateObj.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      amount: this.manualBillAmount,
      lateFee: 0,
      totalAmount: this.manualBillAmount,
      status: 'Unpaid'
    };

    this.apiService.createBill(newBill).subscribe({
      next: (res) => {
        console.log('[DEBUG] createManualBill SUCCESS:', res);
        this.showManualBillForm = false;
        this.manualBillAmount = 0;
        this.manualBillingDate = '';
        this.tempManualBillId = 'MBILL-' + Math.floor(10000 + Math.random() * 90000);
        this.loadUnpaidBills(); // reload bills to display the newly created one
      },
      error: (err) => {
        console.error('[DEBUG] createManualBill FAILED:', err);
        alert('Failed to construct manual bill.');
      }
    });
  }
}
