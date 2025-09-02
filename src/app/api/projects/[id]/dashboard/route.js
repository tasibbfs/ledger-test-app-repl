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

    // Get dashboard data
    const [summary, recentEntries, categoryBreakdown] = await sql.transaction([
      // Total income, expenses, and balance
      sql`
        SELECT 
          COALESCE(SUM(CASE WHEN category = 'income' THEN amount ELSE 0 END), 0) as total_income,
          COALESCE(SUM(CASE WHEN category = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
          COALESCE(SUM(CASE WHEN category = 'income' THEN amount ELSE -amount END), 0) as balance
        FROM ledger_entries 
        WHERE project_id = ${id}
      `,
      
      // Recent entries (last 10)
      sql`
        SELECT id, date_time, description, amount, category, tags
        FROM ledger_entries 
        WHERE project_id = ${id}
        ORDER BY date_time DESC 
        LIMIT 10
      `,
      
      // Category breakdown
      sql`
        SELECT 
          category,
          COUNT(*) as entry_count,
          COALESCE(SUM(amount), 0) as total_amount
        FROM ledger_entries 
        WHERE project_id = ${id}
        GROUP BY category
      `
    ]);

    // Get project info
    const project = await sql`
      SELECT name, description FROM projects WHERE id = ${id}
    `;

    const dashboardData = {
      project: project[0] || {},
      summary: summary[0] || { total_income: 0, total_expenses: 0, balance: 0 },
      recent_entries: recentEntries || [],
      category_breakdown: categoryBreakdown || []
    };

    return new Response(JSON.stringify(dashboardData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching project dashboard:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}