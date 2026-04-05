// Auth API Types and Interfaces

export interface SignupRequest {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
}

export interface SignupResponse {
  message: string;
  userSub: string;
  codeDeliveryDetails: {
    Destination: string;
    DeliveryMedium: string;
    AttributeName: string;
  };
  user: {
    email: string;
    name: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    email: string;
    name: string;
    phoneNumber?: string;
  };
}

export interface ConfirmEmailRequest {
  email: string;
  confirmationCode: string;
}

export interface ConfirmEmailResponse {
  message: string;
  email: string;
}

export interface AuthError {
  message: string;
  code?: string;
}

export interface StoredUserData {
  email: string;
  name: string;
  phoneNumber?: string;
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number;
  loginTime: number;
}
