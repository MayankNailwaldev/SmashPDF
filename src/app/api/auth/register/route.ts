import { hashPassword } from "@/lib/auth";
import { promises as fs } from "fs";
import path from "path";

const USERS_PATH = path.join(process.cwd(), "data", "users.json");

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;
    if (!email || !password) {
      return new Response(JSON.stringify({ error: "email and password required" }), { status: 400 });
    }

    let users: any[] = [];
    try {      const txt = await fs.readFile(USERS_PATH, "utf-8");      users = JSON.parse(txt);
    } catch (e) {      users = [];    }
    if (users.find((u) => u.email === email)) {      return new Response(JSON.stringify({ error: "User already exists" }), { status: 409 });    }    const hash = await hashPassword(password);    users.push({ email, passwordHash: hash });    await fs.mkdir(path.dirname(USERS_PATH), { recursive: true });    await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2), "utf-8");    return new Response(JSON.stringify({ ok: true }), { status: 201 });  } catch (err) {    // eslint-disable-next-line no-console    console.error(err);    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });  }}