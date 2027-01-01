import type {
  InvoiceStatus,
  PaymentProvider,
  PaymentTransactionStatus,
} from "@/generated/prisma/client";

export interface InitCheckoutInput {
  reference: string;
  amountMinor: number;
  currency: string;
  customerEmail: string;
  customerName: string;
  callbackUrl: string;
  metadata?: Record<string, string>;
}

export interface InitCheckoutResult {
  authorizationUrl: string;
  reference: string;
  accessCode?: string;
}

export interface VerifiedProviderTransaction {
  provider: PaymentProvider;
  reference: string;
  providerTxId: string | null;
  status: "SUCCEEDED" | "FAILED" | "PENDING";
  amountMinor: number;
  currency: string;
}

export interface BankAccountView {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string | null;
  isActive: boolean;
  updatedAt: Date;
}

export type { InvoiceStatus, PaymentProvider, PaymentTransactionStatus };
