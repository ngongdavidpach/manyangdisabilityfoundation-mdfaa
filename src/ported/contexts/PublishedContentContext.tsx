import { createContext, useContext } from "react";
import type { PublishedPages } from "@/lib/publicSiteContent.functions";

export const PublishedContentContext = createContext<PublishedPages>({});
export function usePublishedPage(pageKey: string) {
  return useContext(PublishedContentContext)[pageKey];
}