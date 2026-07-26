import { redirect } from "next/navigation";
import { getBoard } from "@/lib/board";

/**
 * Short, stable links for sharing and QR codes: /go/blog lands on whatever
 * hostname that project currently answers on, so the link survives a rename
 * or a custom domain being attached later.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const board = await getBoard();

  const target =
    board.listed.find((project) => project.slug === slug)?.url ??
    board.lab.find((item) => item.slug === slug)?.url;

  redirect(target ?? "/");
}
