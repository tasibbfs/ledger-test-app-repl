import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function getUserId(session) {
  const userResult = await sql`
    SELECT id FROM users WHERE auth_user_id = ${session.user.id}
  `;
  return userResult.length > 0 ? userResult[0].id : null;
}

async function hasProjectAccess(projectId, userId, allowReadOnly = false) {
  // Check if user owns the project
  const ownerCheck = await sql`
    SELECT id FROM projects WHERE id = ${projectId} AND user_id = ${userId}
  `;
  
  if (ownerCheck.length > 0) {
    return { hasAccess: true, isOwner: true };
  }
  
  if (allowReadOnly) {
    // Check if user has read-only access
    const readOnlyCheck = await sql`
      SELECT id FROM read_only_access 
      WHERE project_id = ${projectId} AND auth_user_id = ${userId}
    `;
    
    if (readOnlyCheck.length > 0) {
      return { hasAccess: true, isOwner: false };
    }
  }
  
  return { hasAccess: false, isOwner: false };
}

export async function GET(request, { params: { id } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const userId = await getUserId(session);
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User profile not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { hasAccess } = await hasProjectAccess(id, userId, true);
    if (!hasAccess) {
      return new Response(JSON.stringify({ error: 'Project not found or access denied' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get project details
    const project = await sql`
      SELECT p.*, u.username as owner_username
      FROM projects p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ${id}
    `;

    if (project.length === 0) {
      return new Response(JSON.stringify({ error: 'Project not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify(project[0]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching project:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function PUT(request, { params: { id } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const userId = await getUserId(session);
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User profile not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { hasAccess, isOwner } = await hasProjectAccess(id, userId);
    if (!hasAccess || !isOwner) {
      return new Response(JSON.stringify({ error: 'Project not found or access denied' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const body = await request.json();
    const { name, description } = body;

    // Build update query
    let updateFields = [];
    let values = [];
    let paramCount = 0;

    if (name !== undefined) {
      paramCount++;
      updateFields.push(`name = $${paramCount}`);
      values.push(name);
    }

    if (description !== undefined) {
      paramCount++;
      updateFields.push(`description = $${paramCount}`);
      values.push(description);
    }

    if (updateFields.length === 0) {
      return new Response(JSON.stringify({ error: 'No fields to update' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    paramCount++;
    updateFields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE projects 
      SET ${updateFields.slice(0, -1).join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount}
      RETURNING id, name, description, created_at, updated_at
    `;

    const result = await sql(query, values);

    return new Response(JSON.stringify(result[0]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating project:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function DELETE(request, { params: { id } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const userId = await getUserId(session);
    if (!userId) {
      return new Response(JSON.stringify({ error: 'User profile not found' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { hasAccess, isOwner } = await hasProjectAccess(id, userId);
    if (!hasAccess || !isOwner) {
      return new Response(JSON.stringify({ error: 'Project not found or access denied' }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Delete project (cascades will handle ledger entries and read-only access)
    await sql`
      DELETE FROM projects WHERE id = ${id}
    `;

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error deleting project:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}