import { startExport } from "#lib/server/import-export.js";
import { getUserIfAuthorized } from "#lib/server/query-helpers.ts";

export const GET = async ({ params, locals }) => {
  const { username } = params;

  try {
    const requestedUser = await getUserIfAuthorized(username, locals);
    if (requestedUser instanceof Response) return requestedUser;

    const exportData = await startExport(requestedUser);
    const filename = `myusic-export-${username}-${new Date().toISOString()}.json`;

    return new Response(JSON.stringify(exportData), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("export failed", error);
    return Response.json({ error: "Export failed." }, { status: 500 });
  }
};
