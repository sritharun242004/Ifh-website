import { copy } from "@/landing/copy";
import { LogoMark } from "./Logo";
import { ModeToggle } from "./ModeToggle";
import { SeatChip } from "./SeatChip";

/** Slim always-visible bar: logo left; owner/tenant mode switch (+ live seat chip, owner mode) right. */
export function TopBar() {
  return (
    <header className="topbar">
      <a className="topbar-logo" href="#main" aria-label={copy.topBar.logoLabel}>
        <LogoMark className="logo-mark" priority />
        <span className="logo-text">
          <span className="logo-word">iFindHouse</span>
          <span className="logo-line" lang="ta">
            {copy.brandLine}
          </span>
        </span>
      </a>
      <div className="topbar-right">
        <ModeToggle />
        <span className="only-owner topbar-seats">
          <SeatChip />
        </span>
      </div>
    </header>
  );
}
