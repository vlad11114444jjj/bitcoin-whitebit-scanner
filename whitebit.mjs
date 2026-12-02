export default async (request) => {
  const url = new URL(request.url);
  const interval = url.searchParams.get("interval") || "1h";
  const allowedIntervals = new Set(["1h", "4h"]);
  if (!allowedIntervals.has(interval)) {
    return new Response(JSON.stringify({ success: false, error: "Недозволений інтервал" }), {
      status: 400, headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
  const rawLimit = Number(url.searchParams.get("limit") || 240);
  const limit = Number.isFinite(rawLimit) ? Math.max(205, Math.min(240, Math.floor(rawLimit))) : 240;
  const upstream = new URL("https://whitebit.com/api/v1/public/kline");
  upstream.searchParams.set("market", "BTC_USDT");
  upstream.searchParams.set("interval", interval);
  upstream.searchParams.set("limit", String(limit));
  try {
    const response = await fetch(upstream, {
      headers: { "accept": "application/json", "user-agent": "WhiteBIT-Spot-Scanner/1.0" }
    });
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: "Netlify не зміг з’єднатися з WhiteBIT API" }), {
      status: 502, headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
};