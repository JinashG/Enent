import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Login } from './login/login';
import { Register } from './register/register';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { Profile } from './profile/profile';
import { BillHistory } from './bill-history/bill-history';
import { PayBill } from './pay-bill/pay-bill';
import { RegisterComplaint } from './register-complaint/register-complaint';
import { ComplaintStatus } from './complaint-status/complaint-status';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'home', component: Home },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'admin-dashboard', component: AdminDashboard },
    { path: 'profile', component: Profile },
    { path: 'bill-history', component: BillHistory },
    { path: 'pay-bill', component: PayBill },
    { path: 'register-complaint', component: RegisterComplaint },
    { path: 'complaint-status', component: ComplaintStatus },
    { path: '**', redirectTo: '' }
];
