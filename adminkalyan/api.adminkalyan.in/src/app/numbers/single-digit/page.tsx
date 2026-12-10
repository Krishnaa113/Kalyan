import { SINGLE_DIGITS } from "@/utils/matkaNumbers";
import { GreenTile } from "@/components/NumberTile";

export default function SingleDigitNumbersPage() {
  return (
    <div className="ref-card p-6">
      <h4 className="text-[15px] font-bold text-[#242934] mb-5">Single Digit Numbers</h4>
      <div className="flex flex-wrap gap-5">
        {SINGLE_DIGITS.map((d) => (
          <GreenTile key={d} value={d} />
        ))}
      </div>
    </div>
  );
}
