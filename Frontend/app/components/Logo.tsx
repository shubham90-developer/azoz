import Image from "next/image";
import Link from "next/link";
import React from "react";

const Logo = () => (
  <Link
    href="/"
    className="flex items-center gap-2.5"
    aria-label="MultiServices home"
  >
    <Image
      src="/img/logo.webp"
      alt="MultiServices"
      width={300}
      height={50}
      priority
      className="h-15 w-auto sm:h-18"
    />
  </Link>
);

export default Logo;
