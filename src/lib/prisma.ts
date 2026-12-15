import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

const globalForPragma = globalThis as unknown as {
  sqliteBusyTimeoutSet?: boolean;
};

export async function ensureSqliteBusyTimeout() {
  if (globalForPragma.sqliteBusyTimeoutSet) return;
  try {
    if (process.env.DATABASE_URL?.startsWith("file:")) {
      await prisma.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");
    }
    globalForPragma.sqliteBusyTimeoutSet = true;
  } catch {
    // Ignore if provider is not SQLite
  }
}

export type Serialized<T> = T extends bigint
  ? number
  : T extends Date
    ? string
    : T extends (infer U)[]
      ? Serialized<U>[]
      : T extends object
        ? { [K in keyof T]: Serialized<T[K]> }
        : T;

export function serializeData<T>(data: T): Serialized<T> {
  return JSON.parse(
    JSON.stringify(data, (_key, value) =>
      typeof value === "bigint" ? Number(value) : value
    )
  );
}
