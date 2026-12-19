import { NextRequest } from "next/server";
import { saveChapterEvent } from "@/lib/data/event-admin";

export async function POST(request: NextRequest) {
  return saveChapterEvent(request);
}
