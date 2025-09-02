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

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search');
    const dateFrom = url.searchParams.get('date_from');
    const dateTo = url.searchParams.get('date_to');
    const tags = url.searchParams.get('tags');

    const offset = (page - 1) * limit;

    // Build where conditions
    let whereConditions = ['project_id = $1'];
    let params = [id];
    let paramCount = 1;

    if (category) {
      paramCount++;
      whereConditions.push(`category = $${paramCount}`);
      params.push(category);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(LOWER(description) LIKE LOWER($${paramCount}) OR EXISTS (SELECT 1 FROM unnest(tags) as tag WHERE LOWER(tag) LIKE LOWER($${paramCount})))`);
      params.push(`%${search}%`);
    }

    if (dateFrom) {
      paramCount++;
      whereConditions.push(`date_time >= $${paramCount}`);
      params.push(dateFrom);
    }

    if (dateTo) {
      paramCount++;
      whereConditions.push(`date_time <= $${paramCount}`);
      params.push(dateTo);
    }

    if (tags) {
      const tagList = tags.split(',').map(tag => tag.trim());
      paramCount++;
      whereConditions.push(`tags && $${paramCount}::text[]`);
      params.push(tagList);
    }

    const whereClause = whereConditions.join(' AND ');

    // Get entries with pagination
    const entriesQuery = `
      SELECT id, date_time, description, amount, category, tags, created_at, updated_at
      FROM ledger_entries 
      WHERE ${whereClause}
      ORDER BY date_time DESC 
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;
    params.push(limit, offset);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM ledger_entries 
      WHERE ${whereClause}
    `;
    const countParams = params.slice(0, paramCount);

    const [entries, countResult] = await sql.transaction([
      sql(entriesQuery, params),
      sql(countQuery, countParams)
    ]);

    const total = parseInt(countResult[0]?.total || 0);
    const totalPages = Math.ceil(total / limit);

    return new Response(JSON.stringify({
      entries: entries || [],
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching ledger entries:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request, { params: { id } }) {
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
    const { date_time, description, amount, category, tags } = body;

    if (!date_time || !description || amount === undefined || !category) {
      return new Response(JSON.stringify({ error: 'Missing required fields: date_time, description, amount, category' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (!['income', 'expense'].includes(category)) {
      return new Response(JSON.stringify({ error: 'Category must be either "income" or "expense"' }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const tagsArray = Array.isArray(tags) ? tags : (tags ? [tags] : []);

    // Create ledger entry
    const result = await sql`
      INSERT INTO ledger_entries (project_id, date_time, description, amount, category, tags)
      VALUES (${id}, ${date_time}, ${description}, ${amount}, ${category}, ${tagsArray})
      RETURNING id, date_time, description, amount, category, tags, created_at, updated_at
    `;

    return new Response(JSON.stringify(result[0]), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating ledger entry:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}