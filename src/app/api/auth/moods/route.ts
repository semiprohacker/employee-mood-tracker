import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(req: Request) {
  const session = await getSession();

  // The middleware ensures the session exists. We can safely use the non-null assertion.
  const empId = session!.empId;

  try {
    const body = await req.json();
    const { mood } = body;

    const validMoods = ['Happy', 'Sad', 'Neutral'];
    if (!mood || typeof mood !== 'string' || !validMoods.includes(mood)) {
      return NextResponse.json({ message: 'Invalid mood value' }, { status: 400 });
    }

    // Only increment/decrement for Happy/Sad
    const moodScoreChange =
      mood === 'Happy'
        ? { increment: 1 }
        : mood === 'Sad'
        ? { decrement: 1 }
        : undefined;

    await prisma.mood.upsert({
      where: { employeeId: empId },
      update: {
        mood,
        ...(moodScoreChange && { moodScore: moodScoreChange }),
      },
      create: {
        employeeId: empId,
        mood,
        moodScore: mood === 'Happy' ? 1 : mood === 'Sad' ? -1 : 0,
      },
    });

    return NextResponse.json({ message: 'Mood recorded successfully' }, { status: 200 });

  } catch (error) {
    console.error('Mood submission error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
