import { prisma } from "@/lib/prisma";
import type { BankAccountView } from "./types";

export async function getActiveAcademyBankAccount(): Promise<BankAccountView | null> {
  return prisma.academyBankAccount.findFirst({
    where: { isActive: true },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      bankName: true,
      accountName: true,
      accountNumber: true,
      instructions: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function upsertAcademyBankAccount(input: {
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions?: string | null;
  updatedById: string;
}) {
  const existing = await prisma.academyBankAccount.findFirst({
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });

  if (existing) {
    return prisma.academyBankAccount.update({
      where: { id: existing.id },
      data: {
        bankName: input.bankName.trim(),
        accountName: input.accountName.trim(),
        accountNumber: input.accountNumber.trim(),
        instructions: input.instructions?.trim() || null,
        isActive: true,
        updatedById: input.updatedById,
      },
    });
  }

  return prisma.academyBankAccount.create({
    data: {
      bankName: input.bankName.trim(),
      accountName: input.accountName.trim(),
      accountNumber: input.accountNumber.trim(),
      instructions: input.instructions?.trim() || null,
      isActive: true,
      updatedById: input.updatedById,
    },
  });
}
