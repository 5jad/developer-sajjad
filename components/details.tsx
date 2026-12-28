"use client";

import { X } from "lucide-react";
import { useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

type Props = { id: string; title: string; open: ReactNode; close: string; children: ReactNode };

/** A button and the dialog it opens. */
export function Details({ id, title, open, close, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button size="lg" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">{open}</Button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        className="details"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div className="p-6 text-start sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <h3 id={id} className="font-display text-5xl leading-snug">{title}</h3>
            <Button variant="ghost" size="icon" aria-label={close} onClick={() => dialog.current?.close()}><X aria-hidden /></Button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
