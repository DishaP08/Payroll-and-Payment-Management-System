export interface Project {
  projectId: number;
  projectTitle: string;
  description: string;
  estimatedAmount: number;
  statuss: 'PENDING' | 'APPROVED' | 'COMPLETED';
  createdAt: string; // This will be an ISO date string
  clientName: string;
  organizationName: string;
}

export interface CreateProjectRequest {
  projectTitle: string;
  description: string;
  estimatedAmount: number;
}

export interface VendorProject {
  projectId: number;
  projectName: string;
  description: string;
  status: string;
  organizationName: string;
  vendorName: string;
}

export interface CreateVendorProjectRequest {
  projectName: string;
  description: string;
  vendorId: number;
}