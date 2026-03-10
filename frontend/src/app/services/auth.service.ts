import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, JsonResponse, LoginRequest } from '../models/models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:8080/api/users';
    private currentUserSubject: BehaviorSubject<User | null>;
    public currentUser: Observable<User | null>;

    constructor(private http: HttpClient) {
        const storedUser = localStorage.getItem('currentUser');
        this.currentUserSubject = new BehaviorSubject<User | null>(storedUser ? JSON.parse(storedUser) : null);
        this.currentUser = this.currentUserSubject.asObservable();
    }

    public get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }

    login(loginId: string, password: string): Observable<JsonResponse<User>> {
        return this.http.post<JsonResponse<User>>(`${this.apiUrl}/login`, { loginId, password })
            .pipe(tap(response => {
                if (response.success && response.data) {
                    const userPayload: any = response.data;
                    if (userPayload.userLoginId === 'admin' || userPayload.isAdmin) {
                        userPayload.userType = 'admin';
                    }
                    localStorage.setItem('currentUser', JSON.stringify(userPayload));
                    this.currentUserSubject.next(userPayload);
                }
            }));
    }

    register(user: User): Observable<JsonResponse<User>> {
        return this.http.post<JsonResponse<User>>(`${this.apiUrl}/register`, user);
    }

    logout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('selectedConsumerNo');
        this.currentUserSubject.next(null);
    }

    isLoggedIn(): boolean {
        return !!this.currentUserValue;
    }
}
