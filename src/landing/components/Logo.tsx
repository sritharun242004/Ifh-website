import Image from "next/image";

/** iFindHouse smiling-house mark: the real brand file (same as the main site header), never a redraw.
 *  Brand guide: iFindHouse Green on light surfaces, white on iFindHouse Green. */
export function LogoMark({
  className,
  priority,
  sizes = "40px",
  tone = "green",
}: {
  className?: string;
  priority?: boolean;
  /** Rendered CSS width, so the right file size is picked. */
  sizes?: string;
  tone?: "green" | "white";
}) {
  return (
    <Image
      className={className}
      src={tone === "white" ? "/assets/logo-white.png" : "/assets/logo-green.png"}
      alt=""
      width={1174}
      height={774}
      sizes={sizes}
      priority={priority}
      aria-hidden="true"
    />
  );
}
