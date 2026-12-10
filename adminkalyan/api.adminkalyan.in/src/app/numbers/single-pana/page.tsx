import { SINGLE_PANA_BY_ANK } from "@/utils/matkaNumbers";
import { GreenTile, PinkAnkTile } from "@/components/NumberTile";

export default function SinglePanaNumbersPage() {
  return (
    <div className="ref-card p-6 space-y-5">
      <h4 className="text-[15px] font-bold text-[#242934]">Single Pana Numbers</h4>
      {Object.entries(SINGLE_PANA_BY_ANK).map(([ank, panas]) => (
        <div key={ank} className="space-y-2.5">
          <h5 className="text-[14px] font-medium text-[#495057]">Single Ank</h5>
          <div>
            <PinkAnkTile value={ank} />
          </div>
          <div className="flex flex-wrap gap-3">
            {panas.map((p) => (
              <GreenTile key={p} value={p} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
