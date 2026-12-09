const jsonHeaders = {
  "Content-Type": "application/json",
};

function getRequiredEnvironmentVariable(...names) {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }

  throw new Error(`Missing required environment variable: ${names.join(" or ")}`);
}

export default async function keepAlive() {
  try {
    const supabaseUrl = getRequiredEnvironmentVariable(
      "SUPABASE_URL",
      "VITE_SUPABASE_URL",
    );
    const supabaseKey = getRequiredEnvironmentVariable(
      "SUPABASE_PUBLISHABLE_KEY",
      "VITE_SUPABASE_PUBLISHABLE_KEY",
    );

    // A real table query creates database activity, unlike a ping to the API host.
    const response = await fetch(
      `${supabaseUrl}/rest/v1/poems?select=id&limit=1`,
      {
        headers: {
          apikey: supabaseKey,
        },
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) {
      throw new Error(`Supabase health query failed with status ${response.status}`);
    }

    return new Response(
      JSON.stringify({ ok: true, checkedAt: new Date().toISOString() }),
      { headers: jsonHeaders },
    );
  } catch (error) {
    console.error("Keep-alive check failed", error);

    return new Response(JSON.stringify({ ok: false }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
}
