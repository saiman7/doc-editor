export type DocContent = Record<string, unknown> | string;

export interface DocumentItem {
  id: string;
  title: string;
  content: DocContent;
  updatedAt: string;
}
