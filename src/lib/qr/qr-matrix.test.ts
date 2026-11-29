// Non-régression du générateur QR : les bits de format étaient placés lignes/colonnes
// inversées, ce qui rendait TOUS les QR illisibles par une caméra (corrigé le 2026-11-29).
import { describe, expect, it } from "vitest";
import { encodeQrMatrix } from "./qr-matrix";

// Table ISO/IEC 18004 : niveau de correction L, masque 0 → chaîne de format (bit 14 → bit 0).
const FORMAT_L_MASK0 = "111011111000100";

const bit = (m: boolean[][], r: number, c: number) => (m[r][c] ? "1" : "0");

/** 1re copie (autour du motif haut-gauche), lue du bit 14 au bit 0. */
function readFirstCopy(m: boolean[][]) {
  const b14to9 = [0, 1, 2, 3, 4, 5].map((c) => bit(m, 8, c)).join("");
  const b8to6 = bit(m, 8, 7) + bit(m, 8, 8) + bit(m, 7, 8);
  const b5to0 = [5, 4, 3, 2, 1, 0].map((r) => bit(m, r, 8)).join("");
  return b14to9 + b8to6 + b5to0;
}

/** 2e copie (colonne 8 en bas = bits 14→8, ligne 8 à droite = bits 7→0). */
function readSecondCopy(m: boolean[][]) {
  const n = m.length;
  const b14to8 = [1, 2, 3, 4, 5, 6, 7].map((k) => bit(m, n - k, 8)).join("");
  const b7to0 = [8, 7, 6, 5, 4, 3, 2, 1].map((k) => bit(m, 8, n - k)).join("");
  return b14to8 + b7to0;
}

describe("encodeQrMatrix — conformité ISO/IEC 18004", () => {
  const samples = [
    "HELLO", // version 1
    "https://ofika.ci/c/YgMzPMEobuKmd_9aZ4rV_w", // URL client réelle (version 3)
    "OFIKA-REF:CMD-0842:12345678-aaaa-bbbb-cccc-1234567890ab", // QR de référence du bordereau
    "x".repeat(120), // version 6, deux blocs
  ];

  it.each(samples)("place les deux copies de l'information de format au bon endroit (%s)", (text) => {
    const m = encodeQrMatrix(text);
    expect(readFirstCopy(m)).toBe(FORMAT_L_MASK0);
    expect(readSecondCopy(m)).toBe(FORMAT_L_MASK0);
  });

  it("garde le module sombre fixe et les motifs de synchronisation", () => {
    const m = encodeQrMatrix("HELLO");
    const n = m.length;
    expect(m[n - 8][8]).toBe(true);
    for (let i = 8; i <= n - 9; i++) {
      expect(m[6][i]).toBe(i % 2 === 0);
      expect(m[i][6]).toBe(i % 2 === 0);
    }
  });
});
