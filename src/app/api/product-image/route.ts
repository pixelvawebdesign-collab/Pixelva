import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedImageHosts = new Set([
  "cdn.shopify.com",
  "checkout.nothing.tech",
  "cms-images.mmst.eu",
  "content2.rozetka.com.ua",
  "i02.appmifile.com",
  "image.coolblue.de",
  "image01.oneplus.net",
  "image01-eu.oneplus.net",
  "image01-in.oneplus.net",
  "images.samsung.com",
  "med.csmobiles.com",
  "media.sketchfab.com",
  "multimedia.bbycastatic.ca",
  "rukminim2.flixcart.com",
  "s3-ap-southeast-2.amazonaws.com",
  "store.storeimages.cdn-apple.com",
  "touch.com.ua",
  "www.nfm.com",
  "www.oneplus.com",
  "www.worldshop.eu",
]);

const imageTypes = new Set(["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"]);

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url");
  if (!rawUrl) return new Response("Missing image URL", { status: 400 });

  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return new Response("Invalid image URL", { status: 400 });
  }
  if (target.protocol !== "https:" || target.username || target.password || !allowedImageHosts.has(target.hostname)) {
    return new Response("Image host is not allowed", { status: 403 });
  }

  try {
    let upstream: Response | null = null;
    for (let redirects = 0; redirects <= 3; redirects++) {
      upstream = await fetch(target, {
        headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8", "User-Agent": "PixelvaProductImage/1.0" },
        cache: "force-cache",
        redirect: "manual",
        next: { revalidate: 86400 },
      });

      if (![301, 302, 303, 307, 308].includes(upstream.status)) break;
      const location = upstream.headers.get("location");
      if (!location || redirects === 3) return new Response("Image redirect is unavailable", { status: 502 });
      const redirected = new URL(location, target);
      if (redirected.protocol !== "https:" || !allowedImageHosts.has(redirected.hostname)) {
        return new Response("Image redirect host is not allowed", { status: 403 });
      }
      target = redirected;
    }

    if (!upstream?.ok) return new Response("Image source could not be fetched", { status: upstream?.status === 404 ? 404 : 502 });
    const contentType = (upstream.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!imageTypes.has(contentType)) return new Response("Source did not return a supported image", { status: 415 });

    const contentLength = Number(upstream.headers.get("content-length") ?? 0);
    if (contentLength > 15 * 1024 * 1024) return new Response("Image is too large", { status: 413 });
    const body = await upstream.arrayBuffer();
    if (body.byteLength > 15 * 1024 * 1024) return new Response("Image is too large", { status: 413 });

    return new Response(body, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(body.byteLength),
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Image source is temporarily unavailable", { status: 502 });
  }
}
