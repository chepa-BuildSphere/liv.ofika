import { describe, expect, it } from "vitest";
import { compareHandoverPositions, distanceMeters } from "./geo";

describe("distance GPS à la remise", () => {
  it("calcule une distance réaliste à Abidjan", () => {
    // Cocody Ambassades → Plateau : environ 4,5 km à vol d'oiseau
    const d = distanceMeters({ lat: 5.3498, lng: -3.9874 }, { lat: 5.3237, lng: -4.0213 });
    expect(d).toBeGreaterThan(4_000);
    expect(d).toBeLessThan(5_000);
    expect(distanceMeters({ lat: 5.35, lng: -3.98 }, { lat: 5.35, lng: -3.98 })).toBe(0);
  });

  it("client et livreur côte à côte : pas d'alerte", () => {
    const r = compareHandoverPositions({ lat: 5.3501, lng: -3.9871, accuracy: 15 }, { lat: 5.3498, lng: -3.9874, accuracy: 10 });
    expect(r).toMatchObject({ mismatch: false, toleranceM: 275 });
    expect(r!.distanceM).toBeLessThan(60);
  });

  it("client à 5 km : alerte", () => {
    const r = compareHandoverPositions({ lat: 5.39, lng: -4.03, accuracy: 20 }, { lat: 5.3498, lng: -3.9874, accuracy: 10 });
    expect(r!.mismatch).toBe(true);
    expect(r!.distanceM).toBeGreaterThan(5_000);
  });

  it("tient compte de la précision annoncée, plafonnée à 500 m par téléphone", () => {
    const far = { lat: 5.3498 + 0.0063, lng: -3.9874 }; // ≈ 700 m au nord
    expect(compareHandoverPositions({ ...far, accuracy: 300 }, { lat: 5.3498, lng: -3.9874, accuracy: 200 })!.mismatch).toBe(false);
    expect(compareHandoverPositions({ ...far, accuracy: 10 }, { lat: 5.3498, lng: -3.9874, accuracy: 10 })!.mismatch).toBe(true);
    expect(compareHandoverPositions({ ...far, accuracy: 99_999 }, { lat: 5.3498, lng: -3.9874 })!.toleranceM).toBe(750);
  });

  it("ne conclut rien si un des deux GPS manque", () => {
    expect(compareHandoverPositions(null, { lat: 5.35, lng: -3.98 })).toBeNull();
    expect(compareHandoverPositions({ lat: 5.35, lng: -3.98 }, { lat: null as unknown as number, lng: -3.98 })).toBeNull();
  });
});
