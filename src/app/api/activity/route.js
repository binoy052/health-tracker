import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import connectToDatabase from '@/lib/mongodb';
import ActivityLog from '@/models/ActivityLog';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { activityType, durationMinutes } = await req.json();

    if (!activityType || !durationMinutes || durationMinutes <= 0) {
      return NextResponse.json({ message: 'Invalid input' }, { status: 400 });
    }

    await connectToDatabase();

    const newLog = new ActivityLog({
      user: session.user.id,
      activityType,
      durationMinutes,
    });

    await newLog.save();

    return NextResponse.json({ message: 'Activity logged successfully', log: newLog }, { status: 201 });
  } catch (error) {
    console.error('Activity Logging Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const logs = await ActivityLog.find({
      user: session.user.id,
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ createdAt: -1 });

    return NextResponse.json({ logs }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
