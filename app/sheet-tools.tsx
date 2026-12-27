import { type CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
import { FiShuffle, FiTarget } from "react-icons/fi";

export function SheetTools({ solved, total, picked, message, onPick }: {
  solved: number;
  total: number;
  picked: boolean;
  message: string;
  onPick: () => void;
}) {
  const ratio = total > 0 ? solved / total : 0;
  const percent = Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 }).format(ratio);

  return (
    <section className="sheet-tools" aria-label="Practice tools">
      <section className="dashboard-card sheet-meter" aria-label="Overall progress">
        <header className="sheet-tool-heading">
          <h2><FiTarget aria-hidden="true" /> Sheet progress</h2>
          <span className="sheet-meter-number"><strong data-count={solved}>{solved}</strong> / {total} solved</span>
        </header>
        <div className="meter-perspective" aria-hidden="true">
          <div className="meter-prism" style={{ "--completion": ratio } as CSSProperties}>
            <div className="meter-face meter-front" />
            <div className="meter-face meter-top" />
          </div>
        </div>
        <div className="meter-scale" role="progressbar" aria-label="Problems solved"
          aria-valuenow={solved} aria-valuemin={0} aria-valuemax={total} aria-valuetext={`${solved} of ${total} solved`}>
          <span>0</span><span>{percent} complete</span><span>{total}</span>
        </div>
      </section>
      <section className="dashboard-card picker sheet-picker" aria-label="Problem picker">
        <div className="picker-orbit" aria-hidden="true"><span /><FiShuffle /></div>
        <div className="picker-copy">
          <h2>Find your next problem</h2>
          <p>Choose from unsolved and marked problems in your current filters.</p>
          <Button className="picker-action" label={picked ? "Pick another" : "Pick for me"}
            icon={<FiShuffle aria-hidden="true" />} onClick={onPick} />
          <p className="picker-result" role="status">{message}</p>
        </div>
      </section>
    </section>
  );
}
