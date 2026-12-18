export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

export type FileType = {
  label: string;
  color:
    | "red"
    | "blue"
    | "green"
    | "orange"
    | "gray"
    | "purple"
    | "teal"
    | "pink";
  document: boolean;
};

const fileTypes: Record<string, FileType> = {
  pdf: { label: "PDF", color: "red", document: true },
  doc: { label: "DOC", color: "blue", document: true },
  docx: { label: "DOCX", color: "blue", document: true },
  xls: { label: "XLS", color: "green", document: true },
  xlsx: { label: "XLSX", color: "green", document: true },
  csv: { label: "CSV", color: "green", document: true },
  ppt: { label: "PPT", color: "orange", document: true },
  pptx: { label: "PPTX", color: "orange", document: true },
  txt: { label: "TXT", color: "gray", document: true },
  fig: { label: "FIG", color: "purple", document: false },
  sketch: { label: "SKT", color: "orange", document: false },
  psd: { label: "PSD", color: "blue", document: false },
  ai: { label: "AI", color: "orange", document: false },
  png: { label: "PNG", color: "teal", document: false },
  jpg: { label: "JPG", color: "teal", document: false },
  mp4: { label: "MP4", color: "pink", document: false },
  mp3: { label: "MP3", color: "pink", document: false },
  zip: { label: "ZIP", color: "gray", document: false },
  rar: { label: "RAR", color: "gray", document: false },
  "7z": { label: "7Z", color: "gray", document: false },
};

export function fileType(name: string): FileType {
  const ext = name.includes(".")
    ? (name.split(".").pop() ?? "").toLowerCase()
    : "";
  return (
    fileTypes[ext] ?? {
      label: ext.toUpperCase() || "FICHIER",
      color: "gray",
      document: false,
    }
  );
}
