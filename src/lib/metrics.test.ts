import { describe, expect, it, vi } from "vitest";

const { mockMetric } = vi.hoisted(() => ({
  mockMetric: vi.fn(),
}));

vi.mock("@vercel/functions", () => ({
  metric: mockMetric,
}));

import { emitDurationMs, emitMetric } from "./metrics";

describe("Vercel Custom Metrics helper", () => {
  it("émet une métrique nommée avec des tags bornés", () => {
    mockMetric.mockClear();
    emitMetric("courier.login", 1, { outcome: "success" });
    expect(mockMetric).toHaveBeenCalledTimes(1);
    expect(mockMetric).toHaveBeenCalledWith("courier.login", 1, { outcome: "success" });
  });

  it("refuse le préfixe réservé vercel. et les valeurs non finies", () => {
    mockMetric.mockClear();
    emitMetric("vercel.internal", 1);
    emitMetric("api.v1.duration_ms", Number.NaN);
    expect(mockMetric).not.toHaveBeenCalled();
  });

  it("émet la durée en ms depuis un timestamp performance.now()", () => {
    mockMetric.mockClear();
    const start = performance.now() - 12.5;
    emitDurationMs("courier.login.duration_ms", start, { outcome: "success" });
    expect(mockMetric).toHaveBeenCalledTimes(1);
    const [name, value, tags] = mockMetric.mock.calls[0] as [string, number, Record<string, string>];
    expect(name).toBe("courier.login.duration_ms");
    expect(value).toBeGreaterThanOrEqual(0);
    expect(tags).toEqual({ outcome: "success" });
  });
});
