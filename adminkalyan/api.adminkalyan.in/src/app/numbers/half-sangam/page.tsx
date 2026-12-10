import { ALL_VALID_PANAS, SINGLE_DIGITS } from "@/utils/matkaNumbers";
import { GreenTile, PinkAnkTile } from "@/components/NumberTile";

export default function HalfSangamNumbersPage() {
  return (
    <div className="ref-card p-6 space-y-6">
      <h4 className="text-[15px] font-bold text-[#242934]">Half Sangam Numbers</h4>
      <div className="space-y-3">
        <p className="text-[13px] text-[#74788d]">
          Open Panna + Close Ank (e.g. 128-5) or Open Ank + Close Panna (e.g. 1-357).
        </p>
        <h5 className="text-[14px] font-medium text-[#495057]">Ank</h5>
        <div className="flex flex-wrap gap-3">
          {SINGLE_DIGITS.map((d) => (
            <PinkAnkTile key={d} value={d} />
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h5 className="text-[14px] font-medium text-[#495057]">Panna</h5>
        <div className="flex flex-wrap gap-3">
          {ALL_VALID_PANAS.map((p) => (
            <GreenTile key={p} value={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
