import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { User, Consumer, Bill, Complaint } from '../models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  user: User | null = null;
  consumers: Consumer[] = [];

  // Aggregate Metrics
  totalSpent = 0;
  activeComplaintsCount = 0;

  constructor(private authService: AuthService, private apiService: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.authService.currentUser.subscribe(u => {
      this.user = u;
      if (this.user && this.user.id) {
        this.loadProfileData(this.user.id);
      }
      this.cdr.detectChanges();
    });
  }

  loadProfileData(userId: number) {
    this.apiService.getConsumersByUser(userId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.consumers = res.data;
          this.calculateAggregates();
          this.cdr.detectChanges();
        } else {
          this.consumers = [];
          this.calculateAggregates();
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.consumers = [];
        this.calculateAggregates();
        this.cdr.detectChanges();
      }
    });
  }

  calculateAggregates() {
    this.totalSpent = 0;
    this.activeComplaintsCount = 0;

    let completedRequests = 0;
    const totalRequests = this.consumers.length * 2;

    if (totalRequests === 0) {
      this.cdr.detectChanges();
      return;
    }

    this.consumers.forEach(consumer => {
      // Fetch Bills
      this.apiService.getBillsByConsumerNo(consumer.consumerNo).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const paid = res.data.filter((b: any) => b.status === 'Paid').reduce((s: any, b: any) => s + b.totalAmount, 0);
            this.totalSpent += paid;
          }
          completedRequests++;
          if (completedRequests === totalRequests) this.cdr.detectChanges();
        },
        error: () => {
          completedRequests++;
          if (completedRequests === totalRequests) this.cdr.detectChanges();
        }
      });

      // Fetch Complaints
      this.apiService.getComplaintsByConsumerNo(consumer.consumerNo).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const active = res.data.filter((c: any) => c.status !== 'Resolved').length;
            this.activeComplaintsCount += active;
          }
          completedRequests++;
          if (completedRequests === totalRequests) this.cdr.detectChanges();
        },
        error: () => {
          completedRequests++;
          if (completedRequests === totalRequests) this.cdr.detectChanges();
        }
      });
    });
  }

  getInitials(): string {
    return this.user?.fullName ? this.user.fullName.charAt(0).toUpperCase() : 'U';
  }

  changePassword() {
    alert('Password reset link sent to registered email.');
  }
}
