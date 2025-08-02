import { NextResponse } from 'next/server';

import bcrypt from 'bcryptjs';

import prisma from '@/lib/prisma';


export async function POST(req: Request) {
  try {
    const body = await req.json();
    // The managerId from the form is the manager's Employee ID (e.g., 'MGR123')
    const { empId, email, password, designation, managerId: managerEmpId } = body;

    // 1. Validate input
    if (!empId || !email || !password || !designation) { // managerId is optional
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }


    // 2. Check if employee already exists
    const existingEmployee = await prisma.employee.findFirst({
      where: {
        OR: [{ email }, { empId }],
      },
    });

    if (existingEmployee) {
      if (existingEmployee.email === email) {
        return NextResponse.json(
          { message: 'Employee with this email already exists' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: 'Employee with this ID already exists' },
        { status: 409 }
      );
    }

   // 3. If a manager's employee ID is provided, find their database ID.
    let finalManagerId: string | null = null;
    if (managerEmpId && typeof managerEmpId === 'string' && managerEmpId.trim() !== '') {
      finalManagerId = managerEmpId.trim();

      if (finalManagerId === empId) {
        return NextResponse.json(
          { message: 'An employee cannot be their own manager.' },
          { status: 400 }
        );
      }

      // Add this log to see the exact value being queried
      console.log(`Searching for manager with empId: '${finalManagerId}'`);
      const manager = await prisma.employee.findUnique({
        where: { empId: finalManagerId },
      });

      if (!manager) {
        return NextResponse.json(
          { message: `Manager with ID '${finalManagerId}' not found.` },
          { status: 400 }
        );
      }
    }

    // 4. Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create the new employee
    const employee = await prisma.employee.create({
      data: {
        empId,
        email,
        password: hashedPassword,
        designation,
        managerId: finalManagerId, // Use the trimmed manager's employee ID (string) or null
        mood: {
          create: {
            mood: 'Neutral', // Set a default mood
          },
        },
      },
    });

    // 6. Return a success response (don't send the password back)
    return NextResponse.json(
      { message: 'Employee successfully registered!' },
      { status: 201 }
    );
  } catch (error) {

    console.error('Signup Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
