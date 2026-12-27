import Image from "next/image";
import brandIcon from "./icon.svg";

export const siteName = "Constella";

export function Brand() {
  return (
    <span className="brand-lockup">
      <Image className="brand-symbol" src={brandIcon} alt="" />
      <span className="brand-name">{siteName}</span>
    </span>
  );
}
