import Image from "next/image";
import Link from "next/link";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand-logo" aria-label="ByteTheBasics home">
      <Image
        className={compact ? "brand-logo-image compact" : "brand-logo-image"}
        src="/bytethebasics-contact-banner-transparent.png"
        alt="ByteTheBasics"
        width={1600}
        height={533}
        priority
      />
    </Link>
  );
}
