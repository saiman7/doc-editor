export const ALLOWED_EXTENSIONS = [".txt", ".md"];
export const MAX_FILE_SIZE_BYTES = 1024 * 1024; // 1MB

export function validateAndParseTextFile(
  fileName: string,
  sizeBytes: number,
  rawText: string,
) {
  const lower = fileName.toLowerCase();
  const isValidExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));

  if (!isValidExt) {
    throw new Error("Unsupported file type. Please upload a .txt or .md file.");
  }

  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    throw new Error("File exceeds the 1MB size limit.");
  }

  const title =
    fileName.replace(/\.(txt|md)$/i, "").trim() || "Imported Document";

  // Convert lines into Tiptap JSON nodes (supports basic # and ## headings)
  const lines = rawText.replace(/\r\n/g, "\n").split("\n");
  const content = lines.map((line) => {
    if (line.startsWith("## ")) {
      return {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: line.slice(3) }],
      };
    }
    if (line.startsWith("# ")) {
      return {
        type: "heading",
        attrs: { level: 1 },
        content: [{ type: "text", text: line.slice(2) }],
      };
    }
    if (!line.trim()) {
      return { type: "paragraph" };
    }
    return {
      type: "paragraph",
      content: [{ type: "text", text: line }],
    };
  });

  return {
    title,
    tiptapDoc: {
      type: "doc",
      content: content.length > 0 ? content : [{ type: "paragraph" }],
    },
  };
}
