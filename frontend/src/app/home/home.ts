import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { User, Consumer, Bill } from '../models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  isLoggedIn = false;
  currentUser: User | null = null;
  activeConsumer: Consumer | null = null;
  latestBill: Bill | null = null;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
      this.isLoggedIn = !!user;

      if (this.isLoggedIn && user && user.userType !== 'admin') {
        this.loadDashboardData(user.id!);
      } else if (this.isLoggedIn && user?.userType === 'admin') {
        this.router.navigate(['/admin-dashboard']);
      }
    });
  }

  loadDashboardData(userId: number) {
    this.apiService.getConsumersByUser(userId).subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.length > 0) {
          const stored = localStorage.getItem('selectedConsumerNo');
          const found = res.data.find(c => c.consumerNo === stored);
          this.activeConsumer = found || res.data[0];

          if (this.activeConsumer) {
            this.loadLatestBill(this.activeConsumer.consumerNo);
          }
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.activeConsumer = null;
        this.cdr.detectChanges();
      }
    });
  }

  loadLatestBill(consumerNo: string) {
    this.apiService.getUnpaidBillsByConsumerNo(consumerNo).subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.length > 0) {
          // Assume the first one is the most recent unpaid
          this.latestBill = res.data[0];
        } else {
          this.latestBill = null;
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.latestBill = null;
        this.cdr.detectChanges();
      }
    });
  }
}
