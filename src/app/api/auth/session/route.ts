import { NextResponse } from 'next/server';
import { getSession } from '../../../../lib/session';

export async function GET() {
  const session = await getSession();
  // This will return the session object or null, with a 200 OK status.
  return NextResponse.json(session);
}

