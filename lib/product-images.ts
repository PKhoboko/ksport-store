const BUCKET_PATH = "/storage/v1/object/public/shoe-images/";

/** Only proxy URLs belonging to this project's product image bucket. */
export function productImageStoragePath(imageUrl: string): string | null {
    try {
        const url = new URL(imageUrl);
        const storageOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;
        if (url.origin !== storageOrigin || !url.pathname.startsWith(BUCKET_PATH)) return null;
        const path = decodeURIComponent(url.pathname.slice(BUCKET_PATH.length));
        return path || null;
    } catch {
        return null;
    }
}

export function withProductImageUrls<T extends { id: string | number; image_url: string }>(rows: T[]): T[] {
    return rows.map((row) => productImageStoragePath(row.image_url)
        ? { ...row, image_url: `/api/product-images/${encodeURIComponent(String(row.id))}` }
        : row);
}
