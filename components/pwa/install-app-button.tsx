"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeStandalone(onChange: () => void): () => void {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

function getStandaloneSnapshot(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

function getServerStandaloneSnapshot(): boolean {
  return false;
}

export function InstallAppButton({ className = "" }: { className?: string }) {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const installed = useSyncExternalStore(subscribeStandalone, getStandaloneSnapshot, getServerStandaloneSnapshot);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  if (installed) return null;

  async function install() {
    if (installEvent) {
      await installEvent.prompt();
      await installEvent.userChoice;
      setInstallEvent(null);
      return;
    }
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
    setIosHelp(ios);
    setShowIosHelp((visible) => !visible);
  }

  return (
    <div className="relative">
      <button type="button" onClick={install} aria-expanded={showIosHelp} className={className}>
        <Download className="size-4" aria-hidden="true" />
        Pasang aplikasi
      </button>
      {showIosHelp ? (
        <p role="status" className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-line bg-paper p-3 text-xs leading-relaxed text-ink-600 shadow-soft">
          {iosHelp ? <>Di Safari, ketuk Bagikan lalu pilih <strong>Tambahkan ke Layar Utama</strong>.</> : <>Pilih menu browser lalu gunakan opsi <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</>}
        </p>
      ) : null}
    </div>
  );
}
