export interface User {
    id?: number;
    customerId: string;
    fullName: string;
    userLoginId: string;
    email: string;
    mobile: string;
    accountStatus: string;
    userType: string;
    title?: string;
    address?: string;
    createdAt?: string;
    lastLogin?: string;
    isFirstLogin?: boolean;
    passwordHash?: string;
}

export interface Consumer {
    id?: number;
    consumerNo: string;
    consumerType: string;
    address: string;
    electricalSection: string;
    meterNumber: string;
    sanctionedLoad: string;
    status: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface Bill {
    id?: number;
    billId: string;
    consumerNo: string;
    billingPeriod: string;
    billDate: string;
    dueDate: string;
    disconnectionDate: string;
    amount: number;
    lateFee: number;
    totalAmount: number;
    status: string;
    paymentDate?: string;
    paymentMode?: string;
    paymentReference?: string;
    createdAt?: string;
}

export interface Complaint {
    id?: number;
    complaintId: string;
    consumerNo: string;
    complaintType: string;
    category: string;
    contactPerson: string;
    problemDescription: string;
    address: string;
    status: string;
    assignedTo?: string;
    resolutionRemarks?: string;
    resolvedAt?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface JsonResponse<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp: string;
}

export interface LoginRequest {
    loginId: string;
    password: string;
}
