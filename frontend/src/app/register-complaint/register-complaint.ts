import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Complaint, Consumer } from '../models/models';

@Component({
  selector: 'app-register-complaint',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register-complaint.html',
  styleUrl: './register-complaint.css',
})
export class RegisterComplaint implements OnInit {
  complaintForm!: FormGroup;
  activeConsumer: Consumer | null = null;
  categories: { [key: string]: string[] } = {
    billing: ['High Bill Amount', 'Payment Not Updated', 'Incorrect Meter Reading', 'Tariff Change Request', 'Other'],
    meter: ['Meter Faulty', 'Meter Fast', 'Meter Burnt', 'Display Not Working', 'Other'],
    voltage: ['Voltage Fluctuation', 'Low Voltage', 'Power Outage', 'Other'],
    other: ['Line Setup Request', 'Pole Damage', 'Safety Hazard', 'General Query']
  };
  availableCategories: string[] = [];

  isSubmitting = false;
  isSuccess = false;
  successRefId = '';
  successEstTime = '';

  constructor(private fb: FormBuilder, private apiService: ApiService, private cdr: ChangeDetectorRef, private router: Router) { }

  ngOnInit(): void {
    const activeConsumerNo = localStorage.getItem('selectedConsumerNo');

    // In a real app we would get the full consumer from the App state or API directly.
    // Here we make a quick call if we don't have it.
    if (activeConsumerNo) {
      this.apiService.getConsumerByNo(activeConsumerNo).subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.activeConsumer = res.data;
            this.initForm();
            this.cdr.detectChanges();
          } else {
            this.activeConsumer = null;
            this.initForm();
            this.cdr.detectChanges();
          }
        },
        error: () => {
          this.activeConsumer = null;
          this.initForm();
          this.cdr.detectChanges();
        }
      });
    } else {
      this.initForm();
    }
  }

  initForm(): void {
    this.complaintForm = this.fb.group({
      complaintType: ['', Validators.required],
      category: [{ value: '', disabled: true }, Validators.required],
      consumerNo: [{ value: this.activeConsumer?.consumerNo || '', disabled: true }],
      contactPerson: ['', Validators.required],
      problemDescription: ['', [Validators.required, Validators.minLength(10)]],
      address: [{ value: this.activeConsumer?.address || '', disabled: true }]
    });

    this.complaintForm.get('complaintType')?.valueChanges.subscribe(val => {
      const categoryControl = this.complaintForm.get('category');
      if (val && this.categories[val]) {
        this.availableCategories = this.categories[val];
        categoryControl?.enable();
        categoryControl?.setValue('');
      } else {
        this.availableCategories = [];
        categoryControl?.disable();
        categoryControl?.setValue('');
      }
    });
  }

  onSubmit(): void {
    console.log('[DEBUG] Starting Complaint submission...', { valid: this.complaintForm.valid, activeConsumer: this.activeConsumer });
    if (this.complaintForm.invalid || !this.activeConsumer) {
      console.warn('[DEBUG] Form Invalid or no activeConsumer:', this.complaintForm.errors, this.complaintForm.value);
      this.complaintForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const vals = this.complaintForm.getRawValue();
    console.log('[DEBUG] Form Raw Values:', vals);

    const newComplaint: Complaint = {
      complaintId: 'CMP' + Math.floor(100000 + Math.random() * 900000),
      consumerNo: this.activeConsumer.consumerNo,
      complaintType: vals.complaintType || '',
      category: vals.category || '',
      contactPerson: vals.contactPerson || '',
      problemDescription: vals.problemDescription || '',
      address: this.activeConsumer.address || '',
      status: 'Pending'
    };

    console.log('[DEBUG] Constructed Complaint Payload:', newComplaint);

    this.apiService.createComplaint(newComplaint).subscribe({
      next: (res) => {
        console.log('[DEBUG] Complaint API Success:', res);
        this.isSubmitting = false;
        if (res.success && res.data) {
          this.isSuccess = true;
          this.successRefId = res.data.complaintId;

          let estHours = '48 hours';
          if (vals.complaintType === 'voltage') estHours = '4-6 hours';
          if (vals.category === 'Safety Hazard' || vals.category === 'Power Outage') estHours = '2 hours';

          this.successEstTime = estHours;
          this.router.navigate(['/complaint-status']);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[DEBUG] Complaint API Error:', err);
        this.isSubmitting = false;
        alert('Failed to register complaint. Please try again.');
        this.cdr.detectChanges();
      }
    });
  }

  resetForm(): void {
    this.isSuccess = false;
    this.complaintForm.reset({
      complaintType: '',
      category: { value: '', disabled: true },
      consumerNo: { value: this.activeConsumer?.consumerNo || '', disabled: true },
      contactPerson: '',
      problemDescription: '',
      address: { value: this.activeConsumer?.address || '', disabled: true }
    });
  }
}
