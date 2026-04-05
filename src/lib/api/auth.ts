// Authentication API functions
import { apiClient } from "./client";
import { logger } from "../utils/logger";
import type {
  SignupRequest,
  SignupResponse,
  LoginRequest,
  LoginResponse,
  ConfirmEmailRequest,
  ConfirmEmailResponse,
  AuthError,
  StoredUserData,
} from "./types";

const STORAGE_KEY = "codexai_user";
const AUTH_KEY = "codexai_auth";

/**
 * Sign up a new user
 */
export async function signup(data: SignupRequest): Promise<SignupResponse> {
  try {
    logger.info("Attempting signup for email:", data.email);

    const response = await apiClient.post<SignupResponse>("/auth/signup", {
      email: data.email,
      password: data.password,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
    });

    logger.info("Signup successful", { userSub: response.userSub });
    return response;
  } catch (error) {
    const authError = error as AuthError;
    logger.error("Signup failed:", authError.message);
    throw authError;
  }
}

/**
 * Confirm email with verification code
 */
export async function confirmEmail(data: ConfirmEmailRequest): Promise<ConfirmEmailResponse> {
  try {
    logger.info("Attempting email confirmation for:", data.email);

    const response = await apiClient.post<ConfirmEmailResponse>(
      "/auth/confirm-email",
      {
        email: data.email,
        confirmationCode: data.confirmationCode,
      }
    );

    logger.info("Email confirmation successful");
    return response;
  } catch (error) {
    const authError = error as AuthError;
    logger.error("Email confirmation failed:", authError.message);
    throw authError;
  }
}

/**
 * Log in user
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  try {
    logger.info("Attempting login for email:", data.email);

    const response = await apiClient.post<LoginResponse>("/auth/login", {
      email: data.email,
      password: data.password,
    });

    logger.info("Login successful", { email: response.user.email });
    
    // Store user data in localStorage
    saveUserData(response);

    return response;
  } catch (error) {
    const authError = error as AuthError;
    logger.error("Login failed:", authError.message);
    throw authError;
  }
}

/**
 * Save user data to localStorage
 */
export function saveUserData(response: LoginResponse): void {
  try {
    const userData: StoredUserData = {
      email: response.user.email,
      name: response.user.name,
      phoneNumber: response.user.phoneNumber,
      accessToken: response.accessToken,
      idToken: response.idToken,
      refreshToken: response.refreshToken,
      expiresIn: response.expiresIn,
      loginTime: Date.now(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    localStorage.setItem(AUTH_KEY, "true");
    logger.info("User data saved to localStorage");
  } catch (error) {
    logger.error("Failed to save user data:", error);
    throw error;
  }
}

/**
 * Get stored user data from localStorage
 */
export function getUserData(): StoredUserData | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    const userData = JSON.parse(data) as StoredUserData;
    logger.debug("Retrieved user data from localStorage");
    return userData;
  } catch (error) {
    logger.error("Failed to retrieve user data:", error);
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  const auth = localStorage.getItem(AUTH_KEY);
  return auth === "true";
}

/**
 * Log out user
 */
export function logout(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AUTH_KEY);
    logger.info("User logged out");
  } catch (error) {
    logger.error("Failed to logout:", error);
    throw error;
  }
}

/**
 * Get access token
 */
export function getAccessToken(): string | null {
  const userData = getUserData();
  return userData?.accessToken || null;
}

/**
 * Check if token is expired
 */
export function isTokenExpired(): boolean {
  const userData = getUserData();
  if (!userData) return true;

  const expirationTime = userData.loginTime + userData.expiresIn * 1000;
  const isExpired = Date.now() >= expirationTime;

  if (isExpired) {
    logger.warn("Access token has expired");
  }

  return isExpired;
}
