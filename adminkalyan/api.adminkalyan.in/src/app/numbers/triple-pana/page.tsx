import { TRIPLE_PANAS } from "@/utils/matkaNumbers";
import { GreenTile } from "@/components/NumberTile";

export default function TriplePanaNumbersPage() {
  return (
    <div className="ref-card p-6">
      <h4 className="text-[15px] font-bold text-[#242934] mb-5">Tripple Pana Numbers</h4>
      <div className="flex flex-wrap gap-4">
        {TRIPLE_PANAS.map((p) => (
          <GreenTile key={p} value={p} />
        ))}
      </div>
    </div>
  );
}
