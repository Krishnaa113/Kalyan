import { ALL_VALID_PANAS } from "@/utils/matkaNumbers";
import { GreenTile } from "@/components/NumberTile";

export default function FullSangamNumbersPage() {
  return (
    <div className="ref-card p-6 space-y-6">
      <h4 className="text-[15px] font-bold text-[#242934]">Full Sangam Numbers</h4>
      <div className="space-y-3">
        <h5 className="text-[14px] font-medium text-[#495057]">Open Ank</h5>
        <div className="flex flex-wrap gap-3">
          {ALL_VALID_PANAS.map((p) => (
            <GreenTile key={`o-${p}`} value={p} />
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h5 className="text-[14px] font-medium text-[#495057]">Close Ank</h5>
        <div className="flex flex-wrap gap-3">
          {ALL_VALID_PANAS.map((p) => (
            <GreenTile key={`c-${p}`} value={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
