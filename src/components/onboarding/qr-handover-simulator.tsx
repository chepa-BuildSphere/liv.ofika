"use client";

import { useMemo, useState } from "react";
import { encodeQrMatrix } from "@/lib/qr/qr-matrix";
import {
  CheckCircleIcon,
  MapPinIcon,
  QrCodeIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
} from "@/components/icons";

type SimStage = "READY" | "ARRIVED_QR" | "CODE_REVEALED" | "DELIVERED";

function generateDemoCode(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(1000 + (arr[0] % 9000));
  }
  return "4829";
}

function DemoQrGraphic({ payload }: { payload: string }) {
  const { dim, pathData } = useMemo(() => {
    const matrix = encodeQrMatrix(payload);
    const scale = 4;
    const margin = 3;
    const total = (matrix.length + margin * 2) * scale;
    const parts: string[] = [];
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c]) {
          parts.push(`M${(c + margin) * scale},${(r + margin) * scale}h${scale}v${scale}h-${scale}z`);
        }
      }
    }
    return { dim: total, pathData: parts.join("") };
  }, [payload]);

  return (
    <svg
      viewBox={`0 0 ${dim} ${dim}`}
      width={120}
      height={120}
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR code de démonstration Ofika Delivery"
      className="rounded-lg border border-[#EAEAEA] bg-white p-1"
    >
      <rect width={dim} height={dim} fill="#ffffff" />
      <path d={pathData} fill="#111111" />
    </svg>
  );
}

export function QrHandoverSimulator() {
  const [stage, setStage] = useState<SimStage>("READY");
  const [secretCode, setSecretCode] = useState<string>("4829");
  const [typedCode, setTypedCode] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleArrive() {
    setSecretCode(generateDemoCode());
    setTypedCode("");
    setErrorMsg(null);
    setStage("ARRIVED_QR");
  }

  function handleClientScan() {
    setErrorMsg(null);
    setStage("CODE_REVEALED");
  }

  function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    if (typedCode.trim() === secretCode) {
      setErrorMsg(null);
      setStage("DELIVERED");
    } else {
      setErrorMsg(`Code incorrect. Saisissez les 4 chiffres affichés côté client (${secretCode}).`);
    }
  }

  function handleReset() {
    setStage("READY");
    setTypedCode("");
    setErrorMsg(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAEAEA] bg-[#F7F6F3] px-4 py-3 text-xs">
        <div>
          <p className="font-bold text-[#111111]">Simulateur de remise certifiée (Démonstration)</p>
          <p className="text-[#52525B]">
            Testez en 15 secondes comment le livreur et le client scellent une livraison sans palabre.
          </p>
        </div>
        {stage !== "READY" && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-2.5 font-semibold text-[#111111] hover:border-[#111111]"
          >
            <RotateCcwIcon className="h-3.5 w-3.5" />
            <span>Recommencer</span>
          </button>
        )}
      </div>

      {/* Indicateur 3 étapes */}
      <ol className="grid grid-cols-3 gap-2 text-[11px]">
        <li
          className={`rounded-lg border px-3 py-2 font-medium ${
            stage === "READY"
              ? "border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]"
              : "border-[#15803D]/25 bg-[#F0FDF4] text-[#15803D]"
          }`}
        >
          1. Arrivée GPS &amp; QR
        </li>
        <li
          className={`rounded-lg border px-3 py-2 font-medium ${
            stage === "ARRIVED_QR"
              ? "border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]"
              : stage === "CODE_REVEALED" || stage === "DELIVERED"
                ? "border-[#15803D]/25 bg-[#F0FDF4] text-[#15803D]"
                : "border-[#EAEAEA] bg-white text-[#52525B]"
          }`}
        >
          2. Scan client (4 chiffres)
        </li>
        <li
          className={`rounded-lg border px-3 py-2 font-medium ${
            stage === "CODE_REVEALED"
              ? "border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]"
              : stage === "DELIVERED"
                ? "border-[#15803D]/25 bg-[#F0FDF4] text-[#15803D]"
                : "border-[#EAEAEA] bg-white text-[#52525B]"
          }`}
        >
          3. Validation scellée
        </li>
      </ol>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Téléphone du livreur */}
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
              Écran Livreur (Chrome)
            </span>
            <span className="font-mono text-[10px] text-[#52525B]">CMD-DEMO-0842</span>
          </div>

          {stage === "READY" && (
            <div className="space-y-3 py-2">
              <p className="text-xs text-[#52525B]">
                Le livreur arrive devant le portail à Cocody avec le colis de 18 500 F CFA.
              </p>
              <button
                type="button"
                onClick={handleArrive}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C2410C] px-4 text-xs font-bold text-white hover:bg-[#9A3412]"
              >
                <MapPinIcon className="h-4 w-4" />
                <span>Je suis arrivé (enregistrer GPS + QR)</span>
              </button>
            </div>
          )}

          {(stage === "ARRIVED_QR" || stage === "CODE_REVEALED") && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-lg border border-[#15803D]/20 bg-[#F0FDF4] px-3 py-1.5 text-[11px] text-[#15803D]">
                <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
                <span>GPS capturé : 5.3600, -4.0083 (±11 m)</span>
              </div>

              <div className="flex flex-col items-center gap-2 rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] p-3">
                <DemoQrGraphic payload={`https://ofika.ci/c/demo-${secretCode}`} />
                <span className="font-mono text-[10px] text-[#52525B]">
                  QR valable 3 min · À montrer au client
                </span>
              </div>

              {stage === "CODE_REVEALED" && (
                <form onSubmit={handleVerifyCode} className="space-y-2 border-t border-[#EAEAEA] pt-3">
                  <label className="block text-xs font-semibold text-[#111111]">
                    Saisissez les 4 chiffres dictés par le client
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={typedCode}
                      onChange={(e) => setTypedCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder={secretCode}
                      className="mt-1 h-10 w-full rounded-lg border border-[#A1A1AA] bg-white px-3 text-center font-mono text-lg font-bold tracking-[0.3em] text-[#111111] focus:border-[#C2410C] focus:outline-none"
                    />
                  </label>
                  {errorMsg && (
                    <p role="alert" className="text-[11px] text-[#B91C1C]">
                      {errorMsg}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C2410C] text-xs font-bold text-white hover:bg-[#9A3412]"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    <span>Valider la remise du colis</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {stage === "DELIVERED" && (
            <div className="space-y-2 rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-center">
              <CheckCircleIcon className="mx-auto h-7 w-7 text-[#15803D]" />
              <p className="text-sm font-bold text-[#15803D]">Course validée et scellée !</p>
              <p className="text-[11px] text-[#111111]">
                Le livreur est couvert, le commerçant reçoit la preuve GPS + SHA-256 en direct.
              </p>
            </div>
          )}
        </div>

        {/* Téléphone du client */}
        <div className="rounded-xl border border-[#EAEAEA] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
              Écran Client (Destinataire)
            </span>
            <span className="font-mono text-[10px] text-[#52525B]">Aucune app requise</span>
          </div>

          {stage === "READY" && (
            <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed border-[#EAEAEA] bg-[#FBFBFA] p-4 text-center text-xs text-[#52525B]">
              <QrCodeIcon className="mb-2 h-6 w-6 text-[#A1A1AA]" />
              En attente que le livreur clique sur « Je suis arrivé » pour afficher le QR code.
            </div>
          )}

          {stage === "ARRIVED_QR" && (
            <div className="space-y-3 py-4 text-center">
              <p className="text-xs text-[#52525B]">
                Le client pointe l&apos;appareil photo de son téléphone sur l&apos;écran du livreur.
              </p>
              <button
                type="button"
                onClick={handleClientScan}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 text-xs font-bold text-white hover:bg-[#333333]"
              >
                <QrCodeIcon className="h-4 w-4" />
                <span>Simuler le scan côté client</span>
              </button>
            </div>
          )}

          {stage === "CODE_REVEALED" && (
            <div className="space-y-3 rounded-lg border border-[#C2410C]/30 bg-[#FFF7ED] p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
                Code secret à dicter au livreur
              </p>
              <p className="font-mono text-4xl font-extrabold tracking-[0.25em] text-[#111111]">
                {secretCode}
              </p>
              <p className="text-[11px] text-[#52525B]">
                Tapez maintenant <strong>{secretCode}</strong> sur l&apos;écran livreur à gauche pour sceller la remise.
              </p>
            </div>
          )}

          {stage === "DELIVERED" && (
            <div className="space-y-2 rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-center">
              <ShieldCheckIcon className="mx-auto h-7 w-7 text-[#15803D]" />
              <p className="text-sm font-bold text-[#15803D]">Livré &amp; confirmé</p>
              <p className="text-[11px] text-[#111111]">
                Le reçu de confirmation se met à jour automatiquement sur le téléphone du client.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
