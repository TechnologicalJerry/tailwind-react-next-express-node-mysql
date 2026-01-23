export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

export enum Gender {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  password: string; // Hashed password
  phone?: string;
  gender?: Gender;
  dob?: string; // Date of birth (YYYY-MM-DD)
  role: UserRole;
  resetToken?: string | null;
  resetTokenExpiry?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  password: string;
  phone?: string;
  gender?: Gender;
  dob?: string;
  role?: UserRole;
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  userName?: string;
  email?: string;
  phone?: string;
  gender?: Gender;
  dob?: string;
}

export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  phone?: string;
  gender?: Gender;
  dob?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
