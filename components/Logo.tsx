import Image from "next/image";
import Link from "next/link";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand-logo" aria-label="ByteTheBasics — Learn. Visualize. Implement. Excel.">
      <span className={compact ? "brand-icon-wrap compact" : "brand-icon-wrap"}>
        <Image
          className="brand-icon-image"
          src="/bytethebasics-header-icon.png"
          alt="BTB logo mark"
          width={240}
          height={220}
          priority
        />
      </span>
      {!compact ? (
        <>
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-text-group">
            <span className="brand-wordmark">
              <span className="brand-word-byte">ByteThe</span>
              <span className="brand-word-basics">Basics</span>
            </span>
            <span className="brand-swoosh" aria-hidden="true" />
            <span className="brand-tagline">
              <span className="brand-tagline-rule" aria-hidden="true" />
              <span>Learn. Visualize. Implement. Excel.</span>
              <span className="brand-tagline-rule" aria-hidden="true" />
            </span>
          </span>
        </>
      ) : null}
    </Link>
  );
}
