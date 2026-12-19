import { NextRequest } from "next/server";
import { saveChapterEvent } from "@/lib/data/event-admin";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return saveChapterEvent(request, (await params).id);
}
