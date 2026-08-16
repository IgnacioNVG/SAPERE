/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

type AppRole = 'student' | 'content_editor' | 'admin';
interface CloudflareEnv { DB: D1Database; STORAGE: R2Bucket; ASSETS: Fetcher }
declare namespace App {
  interface Locals {
    runtime: { env: CloudflareEnv };
    user?: { id: string; email: string; name: string; role: AppRole };
  }
}
