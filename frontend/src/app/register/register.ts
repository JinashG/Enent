import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  registrationForm!: FormGroup;
  isSubmitting = false;
  isSuccess = false;
  errorMessage = '';

  registeredCustomerId = '';
  registeredName = '';
  registeredEmail = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }

    this.registrationForm = this.fb.group({
      consumerId: ['', [Validators.required, Validators.pattern('^[0-9]{13}$')]],
      billNumber: ['', [Validators.required, Validators.pattern('^[0-9]{5}$')]],
      customerType: ['', Validators.required],
      electricalSection: ['', Validators.required],
      title: ['', Validators.required],
      customerName: ['', [Validators.required, Validators.maxLength(50)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      email: ['', [Validators.required, Validators.email]],
      countryCode: ['+91', Validators.required],
      mobileNumber: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      userId: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  onReset(): void {
    this.registrationForm.reset();
    this.registrationForm.get('countryCode')?.setValue('+91');
    this.errorMessage = '';
  }

  onSubmit(): void {
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const vals = this.registrationForm.value;

    const newUser = {
      customerId: 'CUS' + Math.floor(100000 + Math.random() * 900000),
      fullName: `${vals.title} ${vals.customerName}`,
      userLoginId: vals.userId,
      email: vals.email,
      mobile: `${vals.countryCode}${vals.mobileNumber}`,
      accountStatus: 'Active',
      userType: vals.customerType,
      address: vals.address,
      passwordHash: vals.password
    };

    const newConsumer = {
      consumerNo: vals.consumerId,
      consumerType: vals.customerType,
      address: vals.address,
      electricalSection: vals.electricalSection,
      meterNumber: 'MTR' + Math.floor(1000000 + Math.random() * 9000000),
      sanctionedLoad: vals.customerType === 'Commercial' ? '15 KW' : '5 KW',
      status: 'Active'
    };

    // Check if consumer already exists
    this.apiService.getConsumerByNo(vals.consumerId).subscribe({
      next: (res) => {
        // If it successfully returns a consumer, it means the ID is taken.
        this.isSubmitting = false;
        this.errorMessage = 'A Consumer with this 13-digit ID already exists in the system. Please use a unique Consumer ID.';
        this.cdr.detectChanges();
      },
      error: (err) => {
        // A 404 Not Found error means the ID is available, so we can proceed safely.
        if (err.status === 404) {
          this.proceedRegistration(newUser, newConsumer);
        } else {
          this.isSubmitting = false;
          this.errorMessage = 'Failed to validate consumer ID with the server.';
          this.cdr.detectChanges();
        }
      }
    });
  }

  proceedRegistration(newUser: any, newConsumer: any): void {
    // Create user first
    this.authService.register(newUser).subscribe({
      next: (resUser) => {
        if (resUser.success && resUser.data) {
          const createdUser = resUser.data;

          // Create consumer
          this.apiService.createConsumer(newConsumer).subscribe({
            next: (resCon) => {
              if (resCon.success && resCon.data && createdUser.id && resCon.data.id) {
                // Link them
                this.apiService.linkConsumerToUser(createdUser.id, resCon.data.id).subscribe({
                  next: () => {
                    this.showSuccess(createdUser.customerId, createdUser.fullName, createdUser.email);
                    this.cdr.detectChanges();
                  },
                  error: (err) => {
                    this.isSubmitting = false;
                    this.errorMessage = 'Failed to link consumer to account. Please contact support.';
                    this.cdr.detectChanges();
                  }
                });
              } else {
                this.showSuccess(createdUser.customerId, createdUser.fullName, createdUser.email);
                this.cdr.detectChanges();
              }
            },
            error: (err) => {
              this.isSubmitting = false;
              this.errorMessage = 'Account created, but failed to setup connection details.';
              this.cdr.detectChanges();
            }
          });
        } else {
          this.isSubmitting = false;
          this.errorMessage = resUser.message || 'Registration failed.';
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Registration failed. User ID or Email may already exist.';
        this.cdr.detectChanges();
      }
    });
  }

  showSuccess(custId: string, name: string, email: string) {
    this.isSubmitting = false;
    this.isSuccess = true;
    this.registeredCustomerId = custId;
    this.registeredName = name;
    this.registeredEmail = email;
  }
}
