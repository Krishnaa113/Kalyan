import React from "react";

export function GreenTile({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center justify-center min-w-[44px] h-10 px-2.5 rounded border border-[#34c38f]/60 bg-[#d6f3e9] text-[#1a1a1a] font-semibold text-[13px] shadow-xs">
      {value}
    </span>
  );
}

export function PinkAnkTile({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center justify-center min-w-[44px] h-10 px-2.5 rounded border border-[#f46a6a]/60 bg-[#fde1e1] text-[#1a1a1a] font-semibold text-[13px] shadow-xs">
      {value}
    </span>
  );
}
