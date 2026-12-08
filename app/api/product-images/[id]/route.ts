import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { productImageStoragePath } from "@/lib/product-images";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    const { data: product, error } = await client.from("shoes").select("image_url").eq("id", params.id).maybeSingle();
    if (error || !product?.image_url) return new NextResponse(null, { status: 404 });

    const path = productImageStoragePath(product.image_url);
    if (!path) return new NextResponse(null, { status: 404 });

    const { data: image, error: downloadError } = await client.storage.from("shoe-images").download(path);
    if (downloadError || !image) return new NextResponse(null, { status: 404 });

    return new NextResponse(image, {
        headers: {
            "Content-Type": image.type || "application/octet-stream",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
        },
    });
}
