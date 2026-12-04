export interface PaymentAccountInfo {
  id: string;
  method: string;
  accountTitle: string;
  accountNumber: string;
  iban: string | null;
  instructions: string | null;
  qrCodeData: string | null;
  isActive: boolean;
}

export interface DonationInfo {
  id: string;
  trackingCode: string;
  donorName: string | null;
  isAnonymous: boolean;
  amountPkr: number;
  paymentMethod: string;
  transactionId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "IGNORED" | "NEEDS_REVISION";
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface LedgerEntry {
  donorName: string | null;
  isAnonymous: boolean;
  amountPkr: number;
  paymentMethod: string;
  createdAt: string;
}

export interface ComplaintInfo {
  id: string;
  trackingCode: string | null;
  message: string;
  screenshotData: string | null;
  reply: string | null;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
}

export interface SiteSettingsInfo {
  whatsappNumber: string;
  phoneNumber: string;
  supportEmail: string;
  chatbotEnabled: boolean;
  donationsEnabled: boolean;
}