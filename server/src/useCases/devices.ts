import { prisma } from "../data/client";

// Registers an anonymous device (no login, no personal data). Safe to call on every app start:
// creates the device once; later calls only save the push token if one was sent (tokens can change).
export async function registerDevice(id: string, expoPushToken?: string): Promise<void> {
  await prisma.device.upsert({
    where: { id },
    update: expoPushToken ? { expoPushToken } : {},
    create: { id, expoPushToken },
  });
}
