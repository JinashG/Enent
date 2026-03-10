import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterOutlet, RouterModule, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { ApiService } from './services/api.service';
import { User, Consumer } from './models/models';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  isLoggedIn = false;
  currentUser: User | null = null;
  consumers: Consumer[] = [];
  activeConsumer: Consumer | null = null;
  currentRoute = '';

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentRoute = event.urlAfterRedirects;
    });
  }

  ngOnInit(): void {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
      this.isLoggedIn = !!user;

      if (user && user.userType !== 'admin' && user.id) {
        this.loadConsumers(user.id);
      } else if (user && user.userType === 'admin') {
        this.consumers = [];
        this.activeConsumer = null;
      }
    });
  }

  loadConsumers(userId: number) {
    this.apiService.getConsumersByUser(userId).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.consumers = res.data;
          if (this.consumers.length > 0) {
            const stored = localStorage.getItem('selectedConsumerNo');
            const found = this.consumers.find(c => c.consumerNo === stored);
            this.activeConsumer = found || this.consumers[0];
            if (!found) {
              localStorage.setItem('selectedConsumerNo', this.activeConsumer.consumerNo);
            }
          } else {
            this.activeConsumer = null;
          }
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.consumers = [];
        this.activeConsumer = null;
        this.cdr.detectChanges();
      }
    });
  }

  onConsumerChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const consumerNo = selectElement.value;
    const found = this.consumers.find(c => c.consumerNo === consumerNo);
    if (found) {
      this.activeConsumer = found;
      localStorage.setItem('selectedConsumerNo', consumerNo);
      // Reload current route to refresh data
      const currentUrl = this.router.url;
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate([currentUrl]);
      });
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
