import { comparePassword, isStoredUser, signToken, type StoredUser } from "@/lib/auth";
import { promises as fs } from "fs";
import path from "path";

const USERS_PATH = path.join(process.cwd(), "data", "users.json");

export async function POST(request: Request) {
  try {
    if (!process.env.JWT_SECRET) {
      return new Response(JSON.stringify({ error: "Authentication is not configured" }), { status: 503 });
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

    const user = users.find((storedUser) => storedUser.email === email);
    if (!user) return new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401 });

    const matchesPassword = await comparePassword(password, user.passwordHash);
    if (!matchesPassword) return new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401 });

    const token = signToken({ email });
    return new Response(JSON.stringify({ token }), { status: 200 });
  } catch (error) {
    console.error("Login request failed.", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}
