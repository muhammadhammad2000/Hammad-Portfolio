import type { IncomingMessage, ServerResponse } from 'node:http';

interface ContactApiRequest extends IncomingMessage {
  body?: unknown;
}

interface ContactApiResponse extends ServerResponse {
  status?: (code: number) => ContactApiResponse;
  json?: (payload: unknown) => void;
}

interface ContactPayload {
  name: string;
  email: string;
  projectType: string;
  message: string;
  website?: string;
  formStartedAt?: number;
}

const DEFAULT_RECIPIENT_EMAIL = 'hammaddeveloper2000@gmail.com';
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MIN_FORM_FILL_MS = 1500;
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

const ipRequestTimestamps = new Map<string, number[]>();

function sendJson(res: ContactApiResponse, statusCode: number, payload: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getClientIp(req: ContactApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipRequestTimestamps.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipRequestTimestamps.set(ip, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  ipRequestTimestamps.set(ip, recent);

  // Prevent unbounded map growth across warm serverless invocations
  if (ipRequestTimestamps.size > 500) {
    for (const [key, timestamps] of ipRequestTimestamps.entries()) {
      const valid = timestamps.filter((ts) => ts > windowStart);
      if (valid.length === 0) {
        ipRequestTimestamps.delete(key);
      } else {
        ipRequestTimestamps.set(key, valid);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

function isOriginAllowed(origin: string, hostHeader?: string): boolean {
  if (!origin) return true;

  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  // Always allow same-origin requests matching the deployment host
  if (hostHeader && parsed.host.toLowerCase() === hostHeader.toLowerCase()) {
    return true;
  }

  // Allow configured custom origins via ALLOWED_ORIGINS (comma-separated)
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (configuredOrigins.includes(origin.toLowerCase())) {
    return true;
  }

  // Allow official GitHub Pages origin for this portfolio
  if (parsed.origin.toLowerCase() === 'https://muhammadhammad2000.github.io') {
    return true;
  }

  // Allow Vercel deployment previews for this project
  if (parsed.protocol === 'https:' && parsed.hostname.toLowerCase().endsWith('.vercel.app')) {
    return true;
  }

  // Allow local development origins
  if (
    process.env.NODE_ENV !== 'production' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  ) {
    return true;
  }

  return false;
}

function applyCorsHeaders(req: ContactApiRequest, res: ContactApiResponse): boolean {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const host = typeof req.headers.host === 'string' ? req.headers.host.trim() : undefined;

  if (!origin) {
    return true;
  }

  if (!isOriginAllowed(origin, host)) {
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  return true;
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\t\x00-\x1F\x7F]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function readJsonBody(req: ContactApiRequest): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Submission payload is too large.' };
      }
      try {
        return { ok: true, data: JSON.parse(req.body) };
      } catch {
        return { ok: false, status: 400, error: 'Invalid JSON request payload.' };
      }
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return { ok: true, data: req.body };
    }
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        resolve({ ok: false, status: 413, error: 'Submission payload is too large.' });
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve({ ok: true, data: raw ? JSON.parse(raw) : {} });
      } catch {
        resolve({ ok: false, status: 400, error: 'Invalid JSON request payload.' });
      }
    });

    req.on('error', () => {
      resolve({ ok: false, status: 400, error: 'Unable to read request body.' });
    });
  });
}

function validatePayload(raw: unknown): { ok: true; value: ContactPayload } | { ok: false; error: string; silentSpam?: boolean } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid contact form submission.' };
  }

  const record = raw as Record<string, unknown>;

  // Honeypot anti-spam trap (hidden field must stay empty for real visitors)
  if (typeof record.website === 'string' && record.website.trim().length > 0) {
    return { ok: false, error: 'Spam check failed.', silentSpam: true };
  }

  // Minimum fill duration check to block automated instant bot posts
  if (typeof record.formStartedAt === 'number' && Number.isFinite(record.formStartedAt)) {
    const elapsed = Date.now() - record.formStartedAt;
    if (elapsed >= 0 && elapsed < MIN_FORM_FILL_MS) {
      return { ok: false, error: 'Please take a moment before submitting the form.' };
    }
  }

  const name = typeof record.name === 'string' ? stripHeaderControls(record.name) : '';
  const email = typeof record.email === 'string' ? stripHeaderControls(record.email) : '';
  const projectType = typeof record.projectType === 'string' ? stripHeaderControls(record.projectType) : '';
  const message = typeof record.message === 'string' ? record.message.replace(/\x00/g, '').trim() : '';

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: 'Please provide your name (2 to 100 characters).' };
  }

  const emailPattern = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
  if (email.length > 254 || !emailPattern.test(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  if (projectType.length < 2 || projectType.length > 120) {
    return { ok: false, error: 'Please select a valid project type.' };
  }

  if (message.length < 15 || message.length > 3000) {
    return { ok: false, error: 'Please provide a project message between 15 and 3000 characters.' };
  }

  return {
    ok: true,
    value: { name, email, projectType, message },
  };
}

export default async function handler(req: ContactApiRequest, res: ContactApiResponse) {
  const corsAllowed = applyCorsHeaders(req, res);
  if (!corsAllowed) {
    return sendJson(res, 403, { ok: false, error: 'Origin is not permitted.' });
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  const contentType = typeof req.headers['content-type'] === 'string' ? req.headers['content-type'] : '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return sendJson(res, 415, { ok: false, error: 'Content-Type must be application/json.' });
  }

  const clientIp = getClientIp(req);
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', String(rateLimit.retryAfterSeconds));
    return sendJson(res, 429, {
      ok: false,
      error: 'Too many inquiries sent recently. Please wait a few minutes before trying again.',
    });
  }

  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) {
    return sendJson(res, parsedBody.status, { ok: false, error: parsedBody.error });
  }

  const validated = validatePayload(parsedBody.data);
  if (!validated.ok) {
    return sendJson(res, 400, { ok: false, error: validated.error });
  }

  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromEmail = (process.env.CONTACT_FROM_EMAIL || '').trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT_EMAIL).trim();

  if (!apiKey || !fromEmail) {
    return sendJson(res, 503, {
      ok: false,
      code: 'EMAIL_SERVICE_UNCONFIGURED',
      error:
        'Email delivery is not configured on the server yet. Please reach out directly at Hammaddeveloper2000@gmail.com.',
    });
  }

  const { name, email, projectType, message } = validated.value;
  const submittedAt = new Date().toISOString();
  const subject = `[Portfolio Inquiry] ${projectType} — ${name}`;

  const plainTextBody = [
    'New portfolio contact form submission',
    '----------------------------------------',
    `Name: ${name}`,
    `Email: ${email}`,
    `Project Type: ${projectType}`,
    `Submitted At (UTC): ${submittedAt}`,
    '',
    'Message:',
    message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#080808; color:#F5F5F5; padding:24px;">
      <div style="max-width:600px; margin:0 auto; border:1px solid #262626; background:#111111; padding:24px;">
        <p style="margin:0 0 8px; font-size:11px; letter-spacing:0.18em; text-transform:uppercase; color:#FF8A45;">
          Portfolio Contact Inquiry
        </p>
        <h2 style="margin:0 0 20px; font-size:22px; color:#F5F5F5;">
          ${escapeHtml(projectType)}
        </h2>
        <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:14px;">
          <tr>
            <td style="padding:8px 0; color:#929292; width:130px;">Name</td>
            <td style="padding:8px 0; color:#F5F5F5;">${escapeHtml(name)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0; color:#929292;">Email</td>
            <td style="padding:8px 0; color:#F5F5F5;">${escapeHtml(email)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0; color:#929292;">Project Type</td>
            <td style="padding:8px 0; color:#F5F5F5;">${escapeHtml(projectType)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0; color:#929292;">Submitted (UTC)</td>
            <td style="padding:8px 0; color:#A3A3A3;">${escapeHtml(submittedAt)}</td>
          </tr>
        </table>
        <div style="border-top:1px solid #262626; padding-top:16px;">
          <p style="margin:0 0 8px; font-size:11px; letter-spacing:0.16em; text-transform:uppercase; color:#929292;">
            Message
          </p>
          <p style="margin:0; white-space:pre-wrap; line-height:1.65; font-size:14px; color:#E5E5E5;">${escapeHtml(message)}</p>
        </div>
      </div>
    </div>
  `.trim();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const providerResponse = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        text: plainTextBody,
        html: htmlBody,
      }),
      signal: controller.signal,
    });

    const providerData = (await providerResponse.json().catch(() => null)) as { id?: string } | null;

    if (!providerResponse.ok || !providerData?.id) {
      return sendJson(res, 502, {
        ok: false,
        error:
          'Your message could not be delivered right now. Please try again shortly or email Hammaddeveloper2000@gmail.com directly.',
      });
    }

    return sendJson(res, 200, {
      ok: true,
      id: providerData.id,
      message: `Thank you, ${name}. Your message has been sent to Hammad.`,
    });
  } catch {
    return sendJson(res, 502, {
      ok: false,
      error:
        'Unable to reach the email delivery service right now. Please try again or email Hammaddeveloper2000@gmail.com directly.',
    });
  } finally {
    clearTimeout(timeout);
  }
}
