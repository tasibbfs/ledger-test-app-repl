import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await request.json();
    const { username, full_name } = body;

    if (!username) {
      return new Response(JSON.stringify({ error: "Username is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Check if user already has a profile
    const existingProfile = await sql`
      SELECT id FROM users WHERE auth_user_id = ${session.user.id}
    `;

    if (existingProfile.length > 0) {
      return new Response(
        JSON.stringify({
          success: true,
          user: existingProfile[0],
          message: "Profile already exists",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Check if username already exists
    const existingUser = await sql`
      SELECT id FROM users WHERE username = ${username}
    `;

    if (existingUser.length > 0) {
      return new Response(
        JSON.stringify({ error: "Username already exists" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Create user profile
    const result = await sql`
      INSERT INTO users (auth_user_id, username, full_name)
      VALUES (${session.user.id}, ${username}, ${full_name || username})
      RETURNING id, username, full_name, created_at
    `;

    return new Response(
      JSON.stringify({
        success: true,
        user: result[0],
      }),
      {
        status: 201,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Error creating user:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
