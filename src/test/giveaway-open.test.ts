// @vitest-environment node
import { DatabaseSync } from "node:sqlite";
import { vi } from "vitest";
import { giveawayStatus, changeGiveaway, registerGiveaway } from "@/server/forms/giveaway";
import type { FormsDatabase } from "@/server/forms/service";
import { describe, expect, it } from "vitest";
import { raceDefaults } from "@/lib/giveaway";
import { giveawayAction, giveawayFields } from "@/server/forms/giveaway";

describe("HX365 Open doubles", () => {
  it("offers only the three Open choices", () => {
    expect(raceDefaults.categories).toEqual(["men", "women", "mixed"]);
  });

  it.each(["proMen", "proWomen"])("rejects %s at setup and on entry", (key) => {
    const categories = ["mixed", key];
    const settings = {
      ...raceDefaults,
      closing: "2026-12-31T23:59",
      rules: "Apenas para testes de validação. ".repeat(4),
    };
    const open = { action: "giveaway-open", revision: 0, confirmed: true, settings };
    expect(giveawayAction.safeParse(open).success).toBe(true);
    expect(
      giveawayAction.safeParse({ ...open, settings: { ...settings, categories } }).success,
    ).toBe(false);
    expect(giveawayFields.shape.categories.safeParse(categories).success).toBe(false);
  });
});

function connect(db: DatabaseSync): FormsDatabase {
  function prepare(sql: string, params: unknown[] = []) {
    return {
      bind: (...values: unknown[]) => prepare(sql, values),
      first: async <T>() => (db.prepare(sql).get(...(params as never[])) ?? null) as T | null,
      run: async () => db.prepare(sql).run(...(params as never[])),
      all: async <T>() => ({ results: db.prepare(sql).all(...(params as never[])) as T[] }),
    };
  }
  return {
    prepare,
    batch: async (statements) => {
      for (const s of statements) await s.run();
      return [];
    },
  };
}

it("publishes the approved Open window once and honours a manual close", async () => {
  const db = new DatabaseSync(":memory:");
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(new Date("2026-12-17T16:50:00Z"));
    const storage = connect(db);
    const statuses = await Promise.all([giveawayStatus(storage), giveawayStatus(connect(db))]);
    for (const info of statuses)
      expect(info).toMatchObject({
        state: "open",
        revision: 1,
        settings: {
          closing: "2026-12-31T23:59",
          categories: ["men", "women", "mixed"],
          rules: expect.stringContaining("1 de janeiro de 2027"),
        },
      });
    const body = {
      id: "test",
      nome: "Ana Exemplo",
      email: "ana@example.org",
      idioma: "pt",
      consent: true,
    } as const;
    const entry = {
      revision: 1,
      instagram: "ana",
      age: 28,
      categories: ["women" as const, "mixed" as const],
      previous: false,
      level: "new" as const,
      pace: "unknown" as const,
      available: true as const,
      stranger: true as const,
      rules: true as const,
    };
    vi.setSystemTime(new Date("2026-12-31T23:58:59Z"));
    expect(await registerGiveaway(storage, body, entry)).toBe(true);
    vi.setSystemTime(new Date("2026-12-31T23:59:00Z"));
    expect((await giveawayStatus(storage)).state).toBe("closed");
    expect(await registerGiveaway(storage, body, entry)).toBe(false);
    vi.setSystemTime(new Date("2026-12-20T14:00:00Z"));
    expect(await changeGiveaway(storage, { action: "giveaway-close", revision: 1 })).toMatchObject({
      ok: true,
    });
    expect(await giveawayStatus(connect(db))).toMatchObject({ state: "closed", revision: 2 });
  } finally {
    db.close();
    vi.useRealTimers();
  }
});
