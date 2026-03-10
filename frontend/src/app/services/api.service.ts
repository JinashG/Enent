import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Consumer, Bill, Complaint, JsonResponse, User } from '../models/models';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private baseUrl = 'http://localhost:8080/api';

    constructor(private http: HttpClient) { }

    // Users
    getUsers(): Observable<JsonResponse<User[]>> {
        return this.http.get<JsonResponse<User[]>>(`${this.baseUrl}/users`);
    }

    // Consumers
    getConsumers(): Observable<JsonResponse<Consumer[]>> {
        return this.http.get<JsonResponse<Consumer[]>>(`${this.baseUrl}/consumers`);
    }

    getConsumerByNo(consumerNo: string): Observable<JsonResponse<Consumer>> {
        return this.http.get<JsonResponse<Consumer>>(`${this.baseUrl}/consumers/number/${consumerNo}`);
    }

    getConsumersByUser(userId: number): Observable<JsonResponse<Consumer[]>> {
        return this.http.get<JsonResponse<Consumer[]>>(`${this.baseUrl}/consumers/user/${userId}`);
    }

    createConsumer(consumer: Consumer): Observable<JsonResponse<Consumer>> {
        return this.http.post<JsonResponse<Consumer>>(`${this.baseUrl}/consumers`, consumer);
    }

    linkConsumerToUser(userId: number, consumerId: number): Observable<JsonResponse<any>> {
        return this.http.post<JsonResponse<any>>(`${this.baseUrl}/consumers/${consumerId}/link/${userId}`, {});
    }

    // Bills
    getBills(): Observable<JsonResponse<Bill[]>> {
        return this.http.get<JsonResponse<Bill[]>>(`${this.baseUrl}/bills`);
    }

    getBillsByConsumerNo(consumerNo: string): Observable<JsonResponse<Bill[]>> {
        return this.http.get<JsonResponse<Bill[]>>(`${this.baseUrl}/bills/consumer/${consumerNo}`);
    }

    getUnpaidBillsByConsumerNo(consumerNo: string): Observable<JsonResponse<Bill[]>> {
        return this.http.get<JsonResponse<Bill[]>>(`${this.baseUrl}/bills/consumer/${consumerNo}/status/Unpaid`);
    }

    createBill(bill: Bill): Observable<JsonResponse<Bill>> {
        return this.http.post<JsonResponse<Bill>>(`${this.baseUrl}/bills`, bill);
    }

    payBill(billId: number, paymentMode: string, paymentReference: string): Observable<JsonResponse<Bill>> {
        return this.http.post<JsonResponse<Bill>>(`${this.baseUrl}/bills/pay`, { billId, paymentMode, paymentReference });
    }

    payMultipleBills(billIds: number[], paymentMode: string, paymentReference: string): Observable<JsonResponse<any>> {
        return this.http.post<JsonResponse<any>>(`${this.baseUrl}/bills/pay-batch`, { billIds, paymentMode, paymentReference });
    }

    // Complaints
    getComplaints(): Observable<JsonResponse<Complaint[]>> {
        return this.http.get<JsonResponse<Complaint[]>>(`${this.baseUrl}/complaints`);
    }

    getComplaintsByConsumerNo(consumerNo: string): Observable<JsonResponse<Complaint[]>> {
        return this.http.get<JsonResponse<Complaint[]>>(`${this.baseUrl}/complaints/consumer/${consumerNo}`);
    }

    createComplaint(complaint: Complaint): Observable<JsonResponse<Complaint>> {
        return this.http.post<JsonResponse<Complaint>>(`${this.baseUrl}/complaints`, complaint);
    }

    updateComplaintStatus(id: number, status: string, remarks?: string): Observable<JsonResponse<Complaint>> {
        return this.http.put<JsonResponse<Complaint>>(`${this.baseUrl}/complaints/${id}/status`, { status, resolutionRemarks: remarks });
    }
}
