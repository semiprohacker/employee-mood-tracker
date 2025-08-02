import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function GET() {
  try {
    const session = await getSession();

    // Check if the user is a manager based on their designation
    const isManager = session?.designation?.toLowerCase().includes('manager');
    if (!session || !isManager) {
      return NextResponse.json(
        { message: 'Forbidden: Access is restricted to managers.' },
        { status: 403 }
      );
    }

    // Find all subordinates of the current manager with their email and mood data
    const subordinates = await prisma.employee.findMany({
      where: {
        managerId: session.empId,
      },
      select: {
        empId: true,
        email: true,
        mood: {
          select: {
            moodScore: true,
          },
        },
      },
    });

    if (subordinates.length === 0) {
      return NextResponse.json({
        averageMoodScore: null,
        teamSize: 0,
        members: [],
      });
    }

    // Transform the data to include member details
    const members = subordinates.map((sub) => ({
      name: sub.email.split('@')[0],
      moodScore: sub.mood?.moodScore ?? 0,
    }));

    // Calculate total and average scores
    const totalScore = members.reduce(
      (acc, member) => acc + member.moodScore,
      0
    );
    const averageMoodScore = members.length > 0 ? totalScore / members.length : null;

    return NextResponse.json({
      averageMoodScore,
      teamSize: subordinates.length,
      members,
    });
  } catch (error) {
    console.error('Team Mood API Error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
