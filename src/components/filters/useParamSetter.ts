"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { hrefWithParam } from "@/lib/url";

/**
 * Changes one search param of the current page and leaves the rest of the URL
 * alone; `null` removes it. Needs a Suspense boundary (it reads the search params).
 */
export function useParamSetter(name: string): { set: (value: string | null) => void; pending: boolean } {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [pending, startTransition] = useTransition();

  function set(value: string | null) {
    const href = hrefWithParam(pathname, search.toString(), name, value);
    startTransition(() => router.push(href, { scroll: false }));
  }

  return { set, pending };
}
