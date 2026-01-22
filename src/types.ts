export interface User {
  id: string;
  email: string;
  password_hash?: string;
  name: string;
  google_id?: string;
  preferred_language: string;
  created_at: string;
  updated_at: string;
}

export interface Debt {
  id: string;
  user_id: string;
  debtor_name: string;
  debtor_email?: string;
  debtor_phone?: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  description?: string;
  due_date?: string;
  status: 'active' | 'paid' | 'overdue';
  type: 'owed_to_me' | 'owed_by_me';
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  debt_id: string;
  amount: number;
  payment_date: string;
  notes?: string;
  created_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  expires_at: string;
  created_at: string;
}

export interface DebtWithPayments extends Debt {
  payments?: Payment[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
