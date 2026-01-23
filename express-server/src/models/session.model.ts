export interface Session {
  id: number;
  userId: number;
  token: string; // JWT token
  status: boolean; // true = active, false = logged out
  loginAt: Date;
  logoutAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSessionInput {
  userId: number;
  token: string;
}

export interface SessionResponse {
  id: number;
  userId: number;
  status: boolean;
  loginAt: Date;
  logoutAt?: Date | null;
  createdAt: Date;
}
