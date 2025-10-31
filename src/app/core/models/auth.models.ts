export interface LoginResponse {
  token: string;
  orgId: number;
  role: string;
}
export interface RegisterOrganizationRequest {
  orgname: string;
  email: string;
  password: string;
   recaptchaToken: string;
}
export interface RegisterOrganizationResponse {
  orgId: number;
  orgname: string;
  email: string;
  status: string;
  token: string;
}