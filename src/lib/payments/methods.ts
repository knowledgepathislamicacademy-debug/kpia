import "server-only";

import type { PaymentProvider } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export interface EnabledPaymentMethods {
  paystack: boolean;
  flutterwave: boolean;
  manualBank: boolean;
}

export interface PaymentMethodFlags {
  paystackEnabled: boolean;
  flutterwaveEnabled: boolean;
  manualBankEnabled: boolean;
  paystackConfigured: boolean;
  flutterwaveConfigured: boolean;
  updatedAt: Date | null;
}

export async function getRawPaymentSettings(): Promise<PaymentMethodFlags> {
  const row = await prisma.academyPaymentSettings.findFirst({
    orderBy: { updatedAt: "desc" },
    select: {
      paystackEnabled: true,
      flutterwaveEnabled: true,
      manualBankEnabled: true,
      updatedAt: true,
    },
  });

  return {
    paystackEnabled: row?.paystackEnabled ?? true,
    flutterwaveEnabled: row?.flutterwaveEnabled ?? true,
    manualBankEnabled: row?.manualBankEnabled ?? true,
    paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY),
    flutterwaveConfigured: Boolean(process.env.FLW_SECRET_KEY),
    updatedAt: row?.updatedAt ?? null,
  };
}

export async function getEnabledPaymentMethods(): Promise<EnabledPaymentMethods> {
  const settings = await getRawPaymentSettings();

  return {
    paystack: settings.paystackEnabled && settings.paystackConfigured,
    flutterwave: settings.flutterwaveEnabled && settings.flutterwaveConfigured,
    manualBank: settings.manualBankEnabled,
  };
}

export function isProviderEnabled(
  methods: EnabledPaymentMethods,
  provider: PaymentProvider,
): boolean {
  if (provider === "PAYSTACK") return methods.paystack;
  if (provider === "FLUTTERWAVE") return methods.flutterwave;
  if (provider === "MANUAL_BANK") return methods.manualBank;
  return false;
}
