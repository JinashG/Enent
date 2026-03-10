import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Complaint } from '../models/models';

@Component({
  selector: 'app-complaint-status',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './complaint-status.html',
  styleUrl: './complaint-status.css',
})
export class ComplaintStatus implements OnInit {
  complaints: Complaint[] = [];

  // Metrics
  totalComplaints = 0;
  activeComplaints = 0;
  resolvedComplaints = 0;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadComplaints();
  }

  loadComplaints(): void {
    const activeConsumerNo = localStorage.getItem('selectedConsumerNo');
    if (!activeConsumerNo) return;

    this.apiService.getComplaintsByConsumerNo(activeConsumerNo).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.complaints = res.data.sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA; // Descending
          });
          this.calculateMetrics();
          this.cdr.detectChanges();
        } else {
          this.complaints = [];
          this.calculateMetrics();
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.complaints = [];
        this.calculateMetrics();
        this.cdr.detectChanges();
      }
    });
  }

  calculateMetrics(): void {
    this.totalComplaints = this.complaints.length;
    this.resolvedComplaints = this.complaints.filter(c => c.status === 'Resolved' || c.status === 'Solved').length;
    this.activeComplaints = this.totalComplaints - this.resolvedComplaints;
  }
}
