import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToDatabase from '@/lib/mongodb';
import FoodLog from '@/models/FoodLog';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('image');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ message: 'No image provided' }, { status: 400 });
    }

    // Prepare image for database storage (dataURI)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');
    const mimeType = file.type;
    const dataUri = `data:${mimeType};base64,${base64Image}`;

    // 1. Send Image to LogMeal API for Segmentation & Recognition
    const logMealFormData = new FormData();
    // Reconstruct a File/Blob to send
    const fileBlob = new Blob([buffer], { type: mimeType });
    logMealFormData.append('image', fileBlob, file.name || 'food.jpg');

    const recognitionRes = await fetch('https://api.logmeal.es/v2/image/segmentation/complete', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.LOGMEAL_API_KEY}`
      },
      body: logMealFormData
    });

    if (!recognitionRes.ok) {
      const errorData = await recognitionRes.text();
      console.error("LogMeal Recognition Error:", errorData);
      
      let errorMessage = 'Failed to recognize food via LogMeal API.';
      try {
        const parsed = JSON.parse(errorData);
        if (parsed.code === 802) {
          errorMessage = "LogMeal Permission Error: Your API Token does not have access to this endpoint. Please make sure you generated an 'API User Token' and not a standard user token in your LogMeal dashboard.";
        } else if (parsed.message) {
          errorMessage = parsed.message;
        }
      } catch (e) {
        // Not JSON
      }
      
      return NextResponse.json({ message: errorMessage }, { status: recognitionRes.status });
    }

    const recognitionData = await recognitionRes.json();
    const imageId = recognitionData.imageId;
    
    // Get the most probable food name if available
    let foodName = "Unknown Food";
    if (recognitionData.segmentation_results && recognitionData.segmentation_results.length > 0) {
      const results = recognitionData.segmentation_results[0].recognition_results;
      if (results && results.length > 0) {
        foodName = results[0].name;
      }
    }

    // 2. Fetch Nutritional Info based on the imageId
    const nutritionRes = await fetch('https://api.logmeal.es/v2/recipe/nutritionalInfo', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.LOGMEAL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ imageId })
    });

    if (!nutritionRes.ok) {
      const errorData = await nutritionRes.text();
      console.error("LogMeal Nutrition Error:", errorData);
      return NextResponse.json({ message: 'Failed to fetch nutritional info' }, { status: nutritionRes.status });
    }

    const nutritionData = await nutritionRes.json();
    const calories = Math.round(nutritionData.nutritional_info?.calories || 0);

    // Save to database
    await connectToDatabase();
    
    const newFoodLog = new FoodLog({
      user: session.user.id,
      imageUrl: dataUri,
      foodName: foodName,
      calories: calories,
    });

    await newFoodLog.save();

    return NextResponse.json({ 
      message: 'Analyzed and saved successfully', 
      log: newFoodLog 
    }, { status: 200 });

  } catch (error) {
    console.error('Food Analysis Error:', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
