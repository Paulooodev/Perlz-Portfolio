import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const TABLES = ["beats", "breakdowns", "packs"];

export async function GET(request) {
    const authHeader = request.headers.get("authorization");
    if(authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response("Unauthorized", { status: 401 })
    }

    const supabase = CreateClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

     // Query all three tables at the same time
     const results = await Promise.all(
        TABLES.map(async (table) => {
            const { error } = await supabase.from(table).select("*").limit(1);
            return { table, ok: !error, error: error?.message ?? null };
        })
     )

     const allOk = results.every((r) => r.ok);
     if(!allOk) console.error("[keep-alive] Some tables failed:", results);

     return Response.json(
        { ok: allOk, results, pingedAt: new Date().toISOString() },
        { status: allOk ? 200 : 500 }
     );
}