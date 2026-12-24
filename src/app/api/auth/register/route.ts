import { hashPassword, isStoredUser, type StoredUser } from "@/lib/auth";
import { promises as fs } from "fs";
import path from "path";

const USERS_PATH = path.join(process.cwd(), "data", "users.json");

export async function POST(request: Request) {
  try {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_PUBLIC_REGISTRATION !== "true") {
      return new Response(JSON.stringify({ error: "Registration is disabled" }), { status: 403 });
    }
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return new Response(JSON.stringify({ error: "email and password required" }), { status: 400 });
    }

    const { email, password } = body as Record<string, unknown>;
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return new Response(JSON.stringify({ error: "email and password required" }), { status: 400 });
    }

    let users: StoredUser[] = [];
    try {
      const txt = await fs.readFile(USERS_PATH, "utf-8");
      const parsed: unknown = JSON.parse(txt);
      users = Array.isArray(parsed) ? parsed.filter(isStoredUser) : [];
    } catch {
      users = [];
    }

    if (users.some((user) => user.email === email)) {
      return new Response(JSON.stringify({ error: "User already exists" }), { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    users.push({ email, passwordHash });
    await fs.mkdir(path.dirname(USERS_PATH), { recursive: true });
    await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2), "utf-8");

    return new Response(JSON.stringify({ ok: true }), { status: 201 });
  } catch (error) {
    console.error("Registration request failed.", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}
