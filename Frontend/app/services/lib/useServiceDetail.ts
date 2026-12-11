"use client";

import { useParams } from "next/navigation";
import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useLang } from "@/store/useLang";

// Every section of /services/[title]/[id] calls this hook.
// RTK Query de-duplicates the request, so the page makes ONE call per language
// no matter how many sections use it.
export const useServiceDetail = () => {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const lang = useLang();

  const query = useGetServiceByIdQuery({ id, lang }, { skip: !id });

  const notFound =
    !id ||
    (query.isError &&
      "status" in (query.error ?? {}) &&
      ((query.error as { status: unknown }).status === 404 ||
        (query.error as { status: unknown }).status === 400));

  // `data` keeps the previous language visible while the new one loads,
  // so toggling EN/AR never flashes an empty page.
  return { ...query, service: query.data, lang, notFound };
};
