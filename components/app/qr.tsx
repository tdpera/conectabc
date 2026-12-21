"use client";
import { useMemo } from "react";
import QRCode from "qrcode";

/** QR code em SVG (um único path), gerado localmente: nítido na tela e na impressão. */
export function QR({ value, className, color = "#03222b", label }: { value: string; className?: string; color?: string; label?: string }) {
  const { d, n } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
    const size = qr.modules.size;
    let path = "";
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) if (qr.modules.get(y, x)) path += `M${x} ${y}h1v1h-1z`;
    return { d: path, n: size };
  }, [value]);
  const m = 2; // margem (quiet zone) em módulos
  return (
    <svg viewBox={`${-m} ${-m} ${n + 2 * m} ${n + 2 * m}`} className={className} role="img" aria-label={label ?? `QR code: ${value}`} shapeRendering="crispEdges">
      <rect x={-m} y={-m} width={n + 2 * m} height={n + 2 * m} fill="#fff" />
      <path d={d} fill={color} />
    </svg>
  );
}

/** Endereço público do site (para links impressos). */
export function siteOrigin() {
  return (process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "");
}
