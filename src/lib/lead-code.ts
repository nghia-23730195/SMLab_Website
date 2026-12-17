import { prisma } from "./prisma";

export async function allocateNextLeadCode(): Promise<string> {
  const year = new Date().getFullYear();
  const seqKey = `LEAD_${year}`;
  const prefix = `LD-${year}-`;
  const likePattern = `${prefix}%`;
  const substrStart = prefix.length + 1;

  const rows = await prisma.$queryRaw<{ value: number | bigint }[]>`
    INSERT INTO Sequence ("key", "value")
    VALUES (
      ${seqKey},
      COALESCE(
        (
          SELECT MAX(CAST(SUBSTR(code, ${substrStart}) AS INTEGER))
          FROM Lead
          WHERE code LIKE ${likePattern}
            AND SUBSTR(code, ${substrStart}) GLOB '[0-9]*'
        ),
        0
      ) + 1
    )
    ON CONFLICT("key") DO UPDATE SET
      value = MAX(
        Sequence.value,
        COALESCE(
          (
            SELECT MAX(CAST(SUBSTR(code, ${substrStart}) AS INTEGER))
            FROM Lead
            WHERE code LIKE ${likePattern}
              AND SUBSTR(code, ${substrStart}) GLOB '[0-9]*'
          ),
          0
        )
      ) + 1
    RETURNING value;
  `;

  const nextNum = Number(rows[0]?.value ?? Date.now());
  return `${prefix}${String(nextNum).padStart(3, "0")}`;
}

