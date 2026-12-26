"use client";

import Link from "next/link";
import { backToCatalogue } from "./storefrontTravel";

type Props = { href: string; children: React.ReactNode; className?: string; returnToOrigin?: boolean };

export function CatalogueLink({ returnToOrigin, href, ...props }: Props) {
  return <Link {...props} href={href} prefetch={false}
    onNavigate={event => backToCatalogue(event, returnToOrigin ? undefined : href)} />;
}
