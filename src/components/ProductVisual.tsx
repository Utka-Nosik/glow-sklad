import Image from "next/image";
import type { Product } from "@/lib/products";

const palettes: Record<string, [string, string, string]> = {
  cleansing: ["#f6e3df", "#e9c6c0", "#b0305c"],
  toners: ["#eef0e6", "#d4dcc6", "#6f8460"],
  serums: ["#f5ece2", "#e6d2bd", "#9a6b45"],
  creams: ["#fbf1ea", "#f0d9cc", "#b0305c"],
  makeup: ["#f8e1e6", "#eebfca", "#8a1f45"],
  vitamins: ["#fdf3d9", "#f3dd9c", "#a0761b"],
  body: ["#ebe9f3", "#d6d1e6", "#6a558f"],
  gifts: ["#f7e6ea", "#e9c3cd", "#8a1f45"],
};

const shapes: Record<string, "tube" | "bottle" | "dropper" | "jar" | "box"> = {
  cleansing: "tube",
  toners: "bottle",
  serums: "dropper",
  creams: "jar",
  makeup: "tube",
  vitamins: "bottle",
  body: "bottle",
  gifts: "box",
};

function Shape({ kind, color }: { kind: string; color: string }) {
  const body = "#ffffff";
  switch (kind) {
    case "tube":
      return (
        <g>
          <path d="M70 40h60l-6 120H76L70 40Z" fill={body} />
          <rect x="82" y="160" width="36" height="22" rx="4" fill={color} />
          <rect x="70" y="34" width="60" height="10" rx="2" fill={color} opacity="0.25" />
        </g>
      );
    case "dropper":
      return (
        <g>
          <rect x="88" y="30" width="24" height="34" rx="10" fill={color} />
          <rect x="84" y="62" width="32" height="14" rx="3" fill={color} opacity="0.7" />
          <rect x="68" y="76" width="64" height="104" rx="14" fill={body} />
        </g>
      );
    case "jar":
      return (
        <g>
          <rect x="52" y="78" width="96" height="30" rx="8" fill={color} />
          <rect x="56" y="104" width="88" height="72" rx="16" fill={body} />
        </g>
      );
    case "box":
      return (
        <g>
          <rect x="44" y="80" width="112" height="96" rx="8" fill={body} />
          <rect x="40" y="66" width="120" height="24" rx="6" fill={body} stroke={color} strokeOpacity="0.2" />
          <rect x="94" y="66" width="12" height="110" fill={color} />
          <path d="M100 66c-14-22-38-18-30 0M100 66c14-22 38-18 30 0" fill="none" stroke={color} strokeWidth="6" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="88" y="28" width="24" height="26" rx="4" fill={color} />
          <rect x="66" y="52" width="68" height="128" rx="18" fill={body} />
        </g>
      );
  }
}

export function ProductVisual({ product, className = "" }: { product: Product; className?: string }) {
  if (product.image) {
    const isRemote = product.image.startsWith("http://") || product.image.startsWith("https://");
    const isPreOptimizedCatalog = product.image.startsWith("/images/catalog/");
    const isContain = product.imageFit === "contain";
    return (
      <div className={`relative overflow-hidden ${isContain ? "bg-white" : ""} ${className}`}>
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized={isRemote || isPreOptimizedCatalog}
          className={isContain ? "object-contain p-2.5 sm:p-3" : "object-cover"}
          sizes="(max-width: 768px) 50vw, 25vw"
        />
      </div>
    );
  }
  const [from, to, accent] = palettes[product.category] ?? palettes.creams;
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(circle at 30% 20%, ${from}, ${to})` }}
    >
      <svg viewBox="0 0 200 200" className="h-3/4 w-3/4 drop-shadow-[0_12px_18px_rgba(58,42,42,0.15)]">
        <Shape kind={shapes[product.category] ?? "bottle"} color={accent} />
        <text
          x="100"
          y="130"
          textAnchor="middle"
          fontSize={product.brand.length > 10 ? "6.6" : "8.5"}
          fontWeight="700"
          fill={accent}
          letterSpacing="0.4"
        >
          {product.category === "gifts" ? "" : product.brand.toUpperCase().slice(0, 16)}
        </text>
      </svg>
    </div>
  );
}
