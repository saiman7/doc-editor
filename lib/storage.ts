import { DocumentItem } from "@/types/document";

const STORAGE_KEY = "nextjs_docs_v1";

export function loadDocuments(): DocumentItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DocumentItem[]) : [];
  } catch {
    return [];
  }
}

export function saveDocuments(docs: DocumentItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
}
