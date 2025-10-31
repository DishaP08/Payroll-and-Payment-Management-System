export interface PendingOrganizationResponse {
  orgId: number;
  name: string;
  email: string;
  status: string;
  kycUrl: string;
}
export interface OrganizationList {
  orgId: number;
  orgname: string;
}