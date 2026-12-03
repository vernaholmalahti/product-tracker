import { prisma } from "../db/client";

// Asks the database the smallest possible question. True if it answers.
export async function isDatabaseReachable(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
