import { AwsClient } from "npm:aws4fetch@1.0.20";

export interface StoredVideo { size: number; contentType: string; head: Uint8Array }

/** Private Cloudflare R2 bucket. `bucketUrl` is the bucket's "S3 API" address: https://<account>.r2.cloudflarestorage.com/<bucket> */
export const createR2 = (bucketUrl: string, accessKeyId: string, secretAccessKey: string) => {
  const base = bucketUrl.trim().replace(/\/+$/, "");
  const client = new AwsClient({ accessKeyId: accessKeyId.trim(), secretAccessKey: secretAccessKey.trim(), service: "s3", region: "auto", retries: 2 });
  const presign = async (method: "GET" | "PUT", key: string, expires: number, headers: Record<string, string> = {}) => {
    const url = new URL(`${base}/${key}`);
    url.searchParams.set("X-Amz-Expires", String(expires));
    // allHeaders makes the content type part of the signature, so another file type is refused.
    const signed = await client.sign(url.toString(), { method, headers, aws: { signQuery: true, allHeaders: true } });
    return signed.url;
  };
  return {
    uploadUrl: (key: string, contentType: string) => presign("PUT", key, 600, { "content-type": contentType }),
    playbackUrl: (key: string) => presign("GET", key, 3600),
    /** Size, type and first bytes of an uploaded file, or null when nothing was uploaded. */
    inspect: async (key: string): Promise<StoredVideo | null> => {
      const response = await client.fetch(`${base}/${key}`, { headers: { range: "bytes=0-15" } });
      if (response.status === 404 || response.status === 416) { await response.body?.cancel(); return null; }
      if (!response.ok) throw new Error(`R2 read failed [${response.status}]: ${await response.text()}`);
      const size = Number(response.headers.get("content-range")?.split("/")[1] ?? response.headers.get("content-length") ?? 0);
      return { size, contentType: response.headers.get("content-type") ?? "", head: new Uint8Array(await response.arrayBuffer()) };
    },
    remove: async (key: string) => {
      const response = await client.fetch(`${base}/${key}`, { method: "DELETE" });
      if (!response.ok && response.status !== 404) throw new Error(`R2 delete failed [${response.status}]: ${await response.text()}`);
      await response.body?.cancel();
    },
  };
};
