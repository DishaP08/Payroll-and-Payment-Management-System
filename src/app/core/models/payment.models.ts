export interface ClientPaymentRequest {
  paymentRequestId: number;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestDate: string; // ISO date string
  clientName: string;
  organizationName: string;
  projectTitle: string;
  remarks?: string;
}

export interface VendorPaymentRequest {
  paymentId: number;
  amount: number;
  purpose: string;
  statuss: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | 'BANK_REJECTED' | 'BANK_APPROVED';
  reason?: string;
}

export interface CreateClientPaymentRequest {
  amount: number;
  clientId: number;
  projectId: number;
  
}

export interface OrgVendorPayment {
    paymentId: number;
    amount: number;
    purpose: string;
    statuss: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | 'BANK_REJECTED';
    vendorId: number;
    organizationId: number;
    reason?: string;
}