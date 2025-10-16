import type { NextApiRequest, NextApiResponse } from "next";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { filename } = req.body || {};
  if (!filename) return res.status(400).json({ error: "filename required" });
  res.status(200).json({ url: "https://example.com/put", key: `uploads/demo/${Date.now()}-${filename}` });
}