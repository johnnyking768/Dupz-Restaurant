import { getStore } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("id");
  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = () => {
        const orders = getStore().orders;
        const order = orderId ? orders.find((item) => item.id === orderId) : undefined;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ order, orders })}\n\n`));
      };
      send();
      interval = setInterval(send, 2500);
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
