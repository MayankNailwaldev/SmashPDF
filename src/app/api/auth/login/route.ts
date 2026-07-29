import { comparePassword, signToken } from "@/lib/auth";
import { promises as fs } from "fs";
import path from "path";

const USERS_PATH = path.join(process.cwd(), "data", "users.json");

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;
    if (!email || !password) return new Response(JSON.stringify({ error: "email and password required" }), { status: 400 });

    let users: any[] = [];
    try {      const txt = await fs.readFile(USERS_PATH, "utf-8");      users = JSON.parse(txt);
    } catch (e) {      users = [];    }    const user = users.find((u) => u.email === email);
    if (!user) return new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401 });    const ok = await comparePassword(password, user.passwordHash);    if (!ok) return new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401 });    const token = signToken({ email });    return new Response(JSON.stringify({ token }), { status: 200 });  } catch (err) {    // eslint-disable-next-line no-console    console.error(err);    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });  }}