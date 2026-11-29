"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { changePinAction, type ChangePinState } from "./actions";

const inputClass =
  "h-12 w-full rounded-[6px] border border-[#d4d8df] bg-[#eef0f3] px-4 font-mono text-lg tracking-[0.4em] tabular-nums text-[#0a0a0a] transition-[background-color,border-color] duration-150 focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/20";

function PinInput({ id, name, label, show }: { id: string; name: string; label: string; show: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#0a0a0a]">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        inputMode="numeric"
        pattern="\d{6}"
        maxLength={6}
        autoComplete={name === "currentPin" ? "current-password" : "new-password"}
        required
        className={`mt-2 ${inputClass}`}
      />
    </div>
  );
}

export function ChangePinForm() {
  const [state, action, pending] = useActionState<ChangePinState, FormData>(changePinAction, { status: "idle" });
  const [show, setShow] = useState(false);

  if (state.status === "done") {
    return (
      <div className="space-y-5">
        <p role="status" className="rounded-[6px] bg-[#edf3ec] px-4 py-3 text-sm font-medium text-[#346538]">
          {state.message}
        </p>
        <Link
          href="/courier"
          className="inline-flex h-12 w-full items-center justify-center rounded-[6px] bg-[#0a0a0a] text-base font-semibold text-white"
        >
          Retour à mes livraisons
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="text-sm font-medium text-[#52525b] hover:text-[#0a0a0a]"
        >
          {show ? "Masquer les codes" : "Afficher les codes"}
        </button>
      </div>

      <PinInput id="current-pin" name="currentPin" label="Code PIN actuel" show={show} />
      <PinInput id="new-pin" name="newPin" label="Nouveau code PIN (6 chiffres)" show={show} />
      <PinInput id="new-pin-confirm" name="newPinConfirmation" label="Confirmer le nouveau code PIN" show={show} />

      <p className="text-sm text-[#52525b]">Évitez les codes faciles comme 123456 ou 000000.</p>

      {state.status === "error" && (
        <p role="alert" className="rounded-[6px] bg-[#fdebec] px-4 py-3 text-sm font-medium text-[#9f2f2d]">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-[6px] bg-[#c2410c] text-base font-semibold text-white transition-colors hover:bg-[#9a3412] disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Changer mon code PIN"}
      </button>
    </form>
  );
}
