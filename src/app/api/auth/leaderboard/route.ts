import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Get all managers and their team members' mood scores
    const managers = await prisma.employee.findMany({
      where: {
        designation: {
          contains: 'Manager',
        },
      },
      select: {
        empId: true,
        email: true,
        subordinates: {
          select: {
            mood: {
              select: {
                moodScore: true,
              },
            },
          },
        },
      },
    });

    const leaderboardData = managers.map((manager) => {
      // Calculate average mood score for each manager's team
      const teamScores = manager.subordinates
        .map((sub) => sub.mood?.moodScore ?? 0)
        .filter((score) => score > 0);

      const averageMoodScore = teamScores.length > 0
        ? teamScores.reduce((acc, score) => acc + score, 0) / teamScores.length
        : 0;

      return {
        managerName: manager.email,
        managerEmpId: manager.empId,
        teamSize: manager.subordinates.length,
        averageMoodScore: Number(averageMoodScore.toFixed(2)),
      };
    });

    return NextResponse.json(leaderboardData);
  } catch (error) {
    console.error('Leaderboard API Error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
