import { NextResponse } from 'next/server';
import { spawnSync } from 'child_process';

export async function GET() {
  try {
    // Check for system qpdf binary
    let qpdfInstalled = false;
    let qpdfVersion: string | null = null;
    try {
      const res = spawnSync('qpdf', ['--version'], { encoding: 'utf8' });
      if (res && (res.status === 0 || (res.stdout && res.stdout.length))) {
        qpdfInstalled = true;
        qpdfVersion = (res.stdout || '').trim().split('\n')[0] || null;
      }
    } catch {
      // spawnSync may throw on Windows if command not found; treat as not installed
      qpdfInstalled = false;
    }

    return NextResponse.json({
      ok: true,
      qpdfInstalled,
      qpdfVersion,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: 'status-check-failed', message }, { status: 500 });
  }
}

