export type PaymentFrequency = 'weekly' | 'monthly' | 'quarterly' | 'annually';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number; // in FCFA
  discount: number; // percent (e.g. 10 for 10%)
  insuranceRate: number; // percent (e.g. 2 for 2% of product price per period)
  image: string;
  images?: string[]; // Multiple images for detail view (max 5)
  description: string;
  specs: string[];
}

export interface Subscription {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  frequency: PaymentFrequency;
  installmentAmount: number;
  totalInstallmentsCount: number;
  installmentsPaidCount: number;
  recipientName?: string; // diaspora mode
  recipientPhone?: string; // diaspora mode
  recipientCity?: string; // diaspora mode
  contractSigned: boolean;
  signatureData?: string; // base64 SVG or signature string
  dateCreated: string;
  nextDueDate: string;
  status: 'active' | 'completed' | 'pending-sync';
  paymentsHistory: {
    id: string;
    amount: number;
    date: string;
    method: 'Visa' | 'Tmoney' | 'Flooz' | 'Carte Bancaire';
    status: 'success' | 'pending';
  }[];
}

export interface OfflineAction {
  id: string;
  type: 'create-subscription' | 'pay-installment';
  payload: any;
  timestamp: number;
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'info' | 'payment' | 'sync' | 'success';
  read: boolean;
}

export interface UserProfile {
  name: string;
  firstname: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  profilePicture?: string;
  incomeProofStatus?: 'none' | 'pending' | 'verified';
  incomeProofType?: string;
  incomeProofUrl?: string;
  incomeProofDateSubmitted?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'admin';
  text?: string;
  fileUrl?: string; // base64 URL or absolute URL for simulated attachments
  fileName?: string;
  fileType?: 'image' | 'file' | 'audio';
  audioDuration?: number; // in seconds
  timestamp: string;
  status: 'sent' | 'pending-sync' | 'synced';
}
