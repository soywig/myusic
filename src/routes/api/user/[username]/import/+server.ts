import { convertImport, startImport } from "#lib/server/import-export.ts";
import { getUserIfAuthorized } from "#lib/server/query-helpers.ts";

export const POST = async ({ params, request, locals }) => {
  const { username } = params;

  try {
    const requestedUser = await getUserIfAuthorized(username, locals);
    if (requestedUser instanceof Response) return requestedUser;

    const data = await request.blob();
    const importData = await convertImport(data as File);
    if (!importData) {
      return Response.json(
        { error: "Invalid import file format." },
        { status: 400 },
      );
    }

    await startImport(requestedUser, importData);
    return Response.json({ message: "Import successful." }, { status: 200 });
  } catch (error: unknown) {
    console.error("import failed", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Import failed." },
      { status: 500 },
    );
  }
};
