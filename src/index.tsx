import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import type { User, Debt, Payment, ApiResponse, DebtWithPayments } from './types'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// ============= UTILITY FUNCTIONS =============

function generateId(): string {
  return crypto.randomUUID()
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password)
  return passwordHash === hash
}

function createSession(userId: string): { id: string; expires_at: string } {
  const sessionId = generateId()
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30) // 30 days
  return {
    id: sessionId,
    expires_at: expiresAt.toISOString()
  }
}

// ============= AUTH ROUTES =============

// Register
app.post('/api/auth/register', async (c) => {
  try {
    const { email, password, name, language = 'fr' } = await c.req.json()

    // Check if user exists
    const existing = await c.env.DB.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).bind(email).first()

    if (existing) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Email already exists' }, 400)
    }

    // Create user
    const userId = generateId()
    const passwordHash = await hashPassword(password)

    await c.env.DB.prepare(
      'INSERT INTO users (id, email, password_hash, name, preferred_language) VALUES (?, ?, ?, ?, ?)'
    ).bind(userId, email, passwordHash, name, language).run()

    // Create session
    const session = createSession(userId)
    await c.env.DB.prepare(
      'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)'
    ).bind(session.id, userId, session.expires_at).run()

    const user = await c.env.DB.prepare(
      'SELECT id, email, name, preferred_language FROM users WHERE id = ?'
    ).bind(userId).first() as User

    return c.json<ApiResponse<{ user: User; sessionId: string }>>({
      success: true,
      data: { user, sessionId: session.id }
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Registration failed' }, 500)
  }
})

// Login
app.post('/api/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json()

    const user = await c.env.DB.prepare(
      'SELECT * FROM users WHERE email = ?'
    ).bind(email).first() as User | null

    if (!user || !user.password_hash) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Invalid credentials' }, 401)
    }

    const valid = await verifyPassword(password, user.password_hash)
    if (!valid) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Invalid credentials' }, 401)
    }

    // Create session
    const session = createSession(user.id)
    await c.env.DB.prepare(
      'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)'
    ).bind(session.id, user.id, session.expires_at).run()

    delete user.password_hash

    return c.json<ApiResponse<{ user: User; sessionId: string }>>({
      success: true,
      data: { user, sessionId: session.id }
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Login failed' }, 500)
  }
})

// Verify session
app.get('/api/auth/verify/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')

    const session = await c.env.DB.prepare(
      'SELECT * FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Invalid session' }, 401)
    }

    const user = await c.env.DB.prepare(
      'SELECT id, email, name, preferred_language FROM users WHERE id = ?'
    ).bind(session.user_id).first() as User

    return c.json<ApiResponse<{ user: User }>>({
      success: true,
      data: { user }
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Verification failed' }, 500)
  }
})

// Logout
app.post('/api/auth/logout/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    await c.env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(sessionId).run()
    return c.json<ApiResponse<null>>({ success: true })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Logout failed' }, 500)
  }
})

// ============= DEBT ROUTES =============

// Get all debts for user
app.get('/api/debts/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')

    // Verify session
    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    const { results } = await c.env.DB.prepare(
      'SELECT * FROM debts WHERE user_id = ? ORDER BY created_at DESC'
    ).bind(session.user_id).all()

    return c.json<ApiResponse<Debt[]>>({
      success: true,
      data: results as Debt[]
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to fetch debts' }, 500)
  }
})

// Get single debt with payments
app.get('/api/debts/:sessionId/:debtId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const debtId = c.req.param('debtId')

    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    const debt = await c.env.DB.prepare(
      'SELECT * FROM debts WHERE id = ? AND user_id = ?'
    ).bind(debtId, session.user_id).first() as Debt | null

    if (!debt) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Debt not found' }, 404)
    }

    const { results: payments } = await c.env.DB.prepare(
      'SELECT * FROM payments WHERE debt_id = ? ORDER BY payment_date DESC'
    ).bind(debtId).all()

    const debtWithPayments: DebtWithPayments = {
      ...debt,
      payments: payments as Payment[]
    }

    return c.json<ApiResponse<DebtWithPayments>>({
      success: true,
      data: debtWithPayments
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to fetch debt' }, 500)
  }
})

// Create debt
app.post('/api/debts/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    const { debtor_name, debtor_email, debtor_phone, total_amount, description, due_date, type } = await c.req.json()

    const debtId = generateId()
    const remaining_amount = total_amount

    await c.env.DB.prepare(
      'INSERT INTO debts (id, user_id, debtor_name, debtor_email, debtor_phone, total_amount, paid_amount, remaining_amount, description, due_date, type, status) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, "active")'
    ).bind(debtId, session.user_id, debtor_name, debtor_email || null, debtor_phone || null, total_amount, remaining_amount, description || null, due_date || null, type).run()

    const debt = await c.env.DB.prepare(
      'SELECT * FROM debts WHERE id = ?'
    ).bind(debtId).first() as Debt

    return c.json<ApiResponse<Debt>>({
      success: true,
      data: debt
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to create debt' }, 500)
  }
})

// Update debt
app.put('/api/debts/:sessionId/:debtId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const debtId = c.req.param('debtId')

    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    const { debtor_name, debtor_email, debtor_phone, description, due_date } = await c.req.json()

    await c.env.DB.prepare(
      'UPDATE debts SET debtor_name = ?, debtor_email = ?, debtor_phone = ?, description = ?, due_date = ?, updated_at = datetime("now") WHERE id = ? AND user_id = ?'
    ).bind(debtor_name, debtor_email || null, debtor_phone || null, description || null, due_date || null, debtId, session.user_id).run()

    const debt = await c.env.DB.prepare(
      'SELECT * FROM debts WHERE id = ?'
    ).bind(debtId).first() as Debt

    return c.json<ApiResponse<Debt>>({
      success: true,
      data: debt
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to update debt' }, 500)
  }
})

// Delete debt
app.delete('/api/debts/:sessionId/:debtId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const debtId = c.req.param('debtId')

    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    await c.env.DB.prepare(
      'DELETE FROM debts WHERE id = ? AND user_id = ?'
    ).bind(debtId, session.user_id).run()

    return c.json<ApiResponse<null>>({ success: true })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to delete debt' }, 500)
  }
})

// ============= PAYMENT ROUTES =============

// Add payment
app.post('/api/payments/:sessionId/:debtId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const debtId = c.req.param('debtId')

    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    // Verify debt belongs to user
    const debt = await c.env.DB.prepare(
      'SELECT * FROM debts WHERE id = ? AND user_id = ?'
    ).bind(debtId, session.user_id).first() as Debt | null

    if (!debt) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Debt not found' }, 404)
    }

    const { amount, notes } = await c.req.json()

    if (amount <= 0 || amount > debt.remaining_amount) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Invalid payment amount' }, 400)
    }

    const paymentId = generateId()
    await c.env.DB.prepare(
      'INSERT INTO payments (id, debt_id, amount, notes) VALUES (?, ?, ?, ?)'
    ).bind(paymentId, debtId, amount, notes || null).run()

    // Update debt
    const newPaidAmount = debt.paid_amount + amount
    const newRemainingAmount = debt.total_amount - newPaidAmount
    const newStatus = newRemainingAmount === 0 ? 'paid' : 'active'

    await c.env.DB.prepare(
      'UPDATE debts SET paid_amount = ?, remaining_amount = ?, status = ?, updated_at = datetime("now") WHERE id = ?'
    ).bind(newPaidAmount, newRemainingAmount, newStatus, debtId).run()

    const payment = await c.env.DB.prepare(
      'SELECT * FROM payments WHERE id = ?'
    ).bind(paymentId).first() as Payment

    return c.json<ApiResponse<Payment>>({
      success: true,
      data: payment
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to add payment' }, 500)
  }
})

// Get payments for debt
app.get('/api/payments/:sessionId/:debtId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    const debtId = c.req.param('debtId')

    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    // Verify debt belongs to user
    const debt = await c.env.DB.prepare(
      'SELECT id FROM debts WHERE id = ? AND user_id = ?'
    ).bind(debtId, session.user_id).first()

    if (!debt) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Debt not found' }, 404)
    }

    const { results } = await c.env.DB.prepare(
      'SELECT * FROM payments WHERE debt_id = ? ORDER BY payment_date DESC'
    ).bind(debtId).all()

    return c.json<ApiResponse<Payment[]>>({
      success: true,
      data: results as Payment[]
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to fetch payments' }, 500)
  }
})

// ============= STATS ROUTES =============

// Get user statistics
app.get('/api/stats/:sessionId', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')

    const session = await c.env.DB.prepare(
      'SELECT user_id FROM sessions WHERE id = ? AND expires_at > datetime("now")'
    ).bind(sessionId).first()

    if (!session) {
      return c.json<ApiResponse<null>>({ success: false, error: 'Unauthorized' }, 401)
    }

    // Calculate statistics
    const owedToMe = await c.env.DB.prepare(
      'SELECT SUM(remaining_amount) as total FROM debts WHERE user_id = ? AND type = "owed_to_me" AND status = "active"'
    ).bind(session.user_id).first()

    const owedByMe = await c.env.DB.prepare(
      'SELECT SUM(remaining_amount) as total FROM debts WHERE user_id = ? AND type = "owed_by_me" AND status = "active"'
    ).bind(session.user_id).first()

    const totalDebts = await c.env.DB.prepare(
      'SELECT COUNT(*) as count FROM debts WHERE user_id = ? AND status = "active"'
    ).bind(session.user_id).first()

    const paidDebts = await c.env.DB.prepare(
      'SELECT COUNT(*) as count FROM debts WHERE user_id = ? AND status = "paid"'
    ).bind(session.user_id).first()

    const stats = {
      totalOwedToMe: (owedToMe as any)?.total || 0,
      totalOwedByMe: (owedByMe as any)?.total || 0,
      activeDebts: (totalDebts as any)?.count || 0,
      paidDebts: (paidDebts as any)?.count || 0,
      netBalance: ((owedToMe as any)?.total || 0) - ((owedByMe as any)?.total || 0)
    }

    return c.json<ApiResponse<typeof stats>>({
      success: true,
      data: stats
    })
  } catch (error) {
    return c.json<ApiResponse<null>>({ success: false, error: 'Failed to fetch stats' }, 500)
  }
})

// ============= FRONTEND ROUTES =============

app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>CFA Solde - Gestion de Dettes</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          .btn-primary {
            @apply bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors;
          }
          .btn-secondary {
            @apply bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-6 rounded-lg transition-colors;
          }
          .card {
            @apply bg-white rounded-xl shadow-lg p-6;
          }
        </style>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <div id="app"></div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app
