const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/api/v1/files/upload`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

export async function uploadMultiple(files: FileList) {
  const formData = new FormData();
  Array.from(files).forEach((f) => formData.append("files", f));
  const res = await fetch(`${API_BASE}/api/v1/files/upload-multiple`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

export async function listFiles(page = 1, limit = 10) {
  const url = new URL(`${API_BASE}/api/v1/files`);
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error("List failed");
  return res.json();
}

export async function deleteFile(id: string) {
  const res = await fetch(`${API_BASE}/api/v1/files/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Delete failed");
  return res.json();
}

export async function getPresignedUrl(type: string) {
  const res = await fetch(`${API_BASE}/api/v1/files/presigned-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ type }),
  });
  if (!res.ok) throw new Error("Failed to get presigned URL");
  return res.json();
}

export async function uploadToPresignedUrl(url: string, file: File) {
  const response = await fetch(url, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!response.ok) throw new Error("Upload to presigned URL failed");
  return true;
}
