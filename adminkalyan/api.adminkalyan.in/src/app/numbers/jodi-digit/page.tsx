import { JODI_DIGITS } from "@/utils/matkaNumbers";
import { GreenTile } from "@/components/NumberTile";

export default function JodiDigitNumbersPage() {
  return (
    <div className="ref-card p-6">
      <h4 className="text-[15px] font-bold text-[#242934] mb-5">Jodi Digit Numbers</h4>
      <div className="flex flex-wrap gap-3">
        {JODI_DIGITS.map((d) => (
          <GreenTile key={d} value={d} />
        ))}
      </div>
    </div>
  );
}
