import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get user from auth_user_id
    const userResult = await sql`
      SELECT id FROM users WHERE auth_user_id = ${session.user.id}
    `;

    if (userResult.length === 0) {
      return new Response(JSON.stringify({ error: 'User profile not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const userId = userResult[0].id;

    // Get projects for the user
    const projects = await sql`
      SELECT id, name, description, created_at, updated_at
      FROM projects
      WHERE user_id = ${userId}
      ORDER BY updated_at DESC
    `;

    return new Response(JSON.stringify(projects), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching projects:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const body = await request.json();
    const { name, description } = body;

    if (!name) {
      return new Response(JSON.stringify({ error: 'Project name is required' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get user from auth_user_id
    const userResult = await sql`
      SELECT id FROM users WHERE auth_user_id = ${session.user.id}
    `;

    if (userResult.length === 0) {
      return new Response(JSON.stringify({ error: 'User profile not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const userId = userResult[0].id;

    // Create project
    const result = await sql`
      INSERT INTO projects (user_id, name, description)
      VALUES (${userId}, ${name}, ${description || ''})
      RETURNING id, name, description, created_at, updated_at
    `;

    return new Response(JSON.stringify(result[0]), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating project:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}