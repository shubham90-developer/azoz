"use client";

import Image from "next/image";
import Link from "next/link";
import { useSite } from "@/store/settingApi";

const Logo = () => {
  const { site, tr, lang } = useSite();
  const uploaded = (lang === "ar" && site?.footerLogo?.url) || site?.logo?.url;
  const name = tr(site?.companyName) || "Home";

  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={name}>
      <Image
        src={uploaded || "/img/logo.webp"}
        alt={name}
        width={300}
        height={50}
        priority
        unoptimized={!!uploaded}
        className="h-15 w-auto sm:h-18"
      />
    </Link>
  );
};

export default Logo;
