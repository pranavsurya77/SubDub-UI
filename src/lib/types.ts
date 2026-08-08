export type Currency = 'USD' | 'INR' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY';

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type Category =
  | 'sports'
  | 'entertainment'
  | 'education'
  | 'gaming'
  | 'productivity'
  | 'utilities'
  | 'other';

export type Status = 'active' | 'cancelled' | 'expired';

export interface Subscription {
  _id: string;
  name: string;
  price: number;
  currency: Currency;
  frequency: Frequency;
  category: Category;
  paymentMethod: string;
  plan?: string;
  status: Status;
  startDate: string;
  renewalDate: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface DetectedSubscription {
  _id: string;
  name: string;
  amount: number;
  currency: Currency;
  frequency: Frequency;
  category: Category;
  confidence: number;
  status: 'suggested' | 'confirmed' | 'dismissed';
  isConfirmed: boolean;
  lastTransactionDate?: string;
  nextExpectedDate?: string;
  sampleSubject?: string;
  sampleSender?: string;
  occurrenceCount?: number;
}

export interface UserPreferences {
  reminders?: {
    days7?: boolean;
    days5?: boolean;
    days2?: boolean;
    days1?: boolean;
    weeklyDigest?: boolean;
    customDays?: number[];
  };
  timezone?: string;
}

export interface User {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatar?: string;
  role?: 'user' | 'admin';
  defaultCurrency?: Currency;
  additionalReminderEmails?: string[];
  preferences?: UserPreferences;
  createdAt?: string;
}

export interface GmailStatus {
  connected: boolean;
  account?: {
    email: string;
    lastSync?: string;
  };
}

export interface GmailScanStatus {
  status: 'idle' | 'scanning' | 'done' | 'error';
  jobId?: string;
  progress?: { processed: number; imported: number; total?: number };
}

export interface ApiErrorShape {
  message: string;
  status?: number;
}
