import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import connectToDatabase from '@/lib/mongodb';
import FoodLog from '@/models/FoodLog';
import ActivityLog from '@/models/ActivityLog';
import WaterLog from '@/models/WaterLog';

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

    const userId = session.user.id;
    const dateQuery = { user: userId, createdAt: { $gte: startOfDay, $lte: endOfDay } };

    // Get today's logs
    const [foodLogs, activityLogs, waterLogs] = await Promise.all([
      FoodLog.find(dateQuery),
      ActivityLog.find(dateQuery),
      WaterLog.find(dateQuery)
    ]);

    // Calculate summaries
    const totalCaloriesConsumed = foodLogs.reduce((sum, log) => sum + log.calories, 0);
    
    // Simple estimation: ~5 calories per minute for Exercise, ~1 for Work/Movies (very rough estimate)
    const totalCaloriesBurned = activityLogs.reduce((sum, log) => {
        const factor = log.activityType.toLowerCase() === 'exercise' ? 5 : 1.2;
        return sum + (log.durationMinutes * factor);
    }, 0);

    const totalWaterMl = waterLogs.reduce((sum, log) => sum + log.amountMl, 0);

    return NextResponse.json({
      summary: {
        totalCaloriesConsumed,
        totalCaloriesBurned: Math.round(totalCaloriesBurned),
        totalWaterMl,
      },
      recentActivity: activityLogs.slice(0, 5),
      recentFood: foodLogs.slice(0, 5)
    }, { status: 200 });

  } catch (error) {
    console.error('Dashboard Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
