import type { NextApiRequest, NextApiResponse } from "next";
import { MOCK_ANNOUNCEMENTS } from "@/lib/data";

const PAGE_SIZE = 20;

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const page = Math.max(1, parseInt((req.query.page as string) ?? "1"));
  const search = ((req.query.search as string) ?? "").toLowerCase().trim();
  const category = ((req.query.category as string) ?? "").trim();

  let filtered = MOCK_ANNOUNCEMENTS.filter((a) => {
    const matchCat = !category || a.category === category;
    const matchQ =
      !search ||
      a.ticker.toLowerCase().includes(search) ||
      a.companyName.toLowerCase().includes(search) ||
      a.title.toLowerCase().includes(search);
    return matchCat && matchQ;
  });

  const total = filtered.length;
  const start = (page - 1) * PAGE_SIZE;
  const announcements = filtered.slice(start, start + PAGE_SIZE);

  res.status(200).json({ announcements, total, page, pageSize: PAGE_SIZE });
}
