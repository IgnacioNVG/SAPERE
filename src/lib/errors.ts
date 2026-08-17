export const SUPPORT_EMAIL = 'consultorasapere@gmail.com';

export interface ErrorContext {
  source?: string;
  severity?: 'warning' | 'error' | 'critical';
  path?: string;
  method?: string;
  userId?: string;
  userAgent?: string;
  details?: Record<string, unknown>;
}

export interface ErrorIncident {
  id: string;
  code: string;
  occurredAt: string;
  message: string;
}

function safeMessage(error: unknown) {
  if (error instanceof Error) return error.message.slice(0, 2_000);
  if (typeof error === 'string') return error.slice(0, 2_000);
  return 'Error inesperado';
}

function safeStack(error: unknown) {
  return error instanceof Error ? error.stack?.slice(0, 12_000) ?? null : null;
}

export function createIncidentCode(date = new Date()) {
  const day = date.toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = crypto.randomUUID().split('-')[0].toUpperCase();
  return `SAP-${day}-${suffix}`;
}

export async function recordError(
  db: D1Database | undefined,
  error: unknown,
  context: ErrorContext = {},
): Promise<ErrorIncident> {
  const occurredAt = new Date().toISOString();
  const incident: ErrorIncident = {
    id: `error-${crypto.randomUUID()}`,
    code: createIncidentCode(new Date(occurredAt)),
    occurredAt,
    message: safeMessage(error),
  };
  const entry = {
    code: incident.code,
    source: context.source ?? 'runtime',
    severity: context.severity ?? 'error',
    path: context.path ?? 'ruta no disponible',
    method: context.method ?? 'GET',
    message: incident.message,
    stack: safeStack(error),
    details: context.details ?? {},
    userId: context.userId ?? null,
    userAgent: context.userAgent?.slice(0, 1_000) ?? null,
  };

  console.error('[SAPERE incident]', JSON.stringify({...entry, stack: entry.stack?.slice(0, 2_000)}));

  if (db) {
    try {
      await db.prepare(`INSERT INTO error_events
        (id, code, source, severity, path, method, message, stack, context_json, user_id, user_agent, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(
          incident.id,
          entry.code,
          entry.source,
          entry.severity,
          entry.path,
          entry.method,
          entry.message,
          entry.stack,
          JSON.stringify(entry.details),
          entry.userId,
          entry.userAgent,
          occurredAt,
        ).run();
    } catch (loggingError) {
      console.error('[SAPERE error logger unavailable]', safeMessage(loggingError), entry.code);
    }
  }

  return incident;
}

export function publicErrorLog(code: string, occurredAt: string, path: string) {
  return [`Código: ${code}`, `Fecha: ${occurredAt}`, `Ruta: ${path}`].join('\n');
}
