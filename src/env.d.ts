/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

type AppRole = 'student' | 'content_editor' | 'admin';
interface CloudflareEnv { DB: D1Database; STORAGE: R2Bucket; ASSETS: Fetcher; RESEND_API_KEY?: string; SAPERE_EMAIL_FROM?: string }
declare namespace App {
  interface Locals {
    runtime: { env: CloudflareEnv };
    db?: D1Database;
    user?: { id: string; email: string; name: string; role: AppRole };
  }
}
