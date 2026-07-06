import { getStore } from "@/lib/server-store";
import { sortChatSessions } from "@/lib/support-chat";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = () => {
        const sessions = sortChatSessions(getStore().chatSessions);
        const session = sessionId ? sessions.find((item) => item.id === sessionId) : undefined;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ session, sessions })}\n\n`),
        );
      };
      send();
      interval = setInterval(send, 2000);
    },
    cancel() {
      if (interval) clearInterval(interval);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
