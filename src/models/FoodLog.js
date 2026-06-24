import mongoose from 'mongoose';

const FoodLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  imageUrl: {
    type: String,
  },
  foodName: {
    type: String,
    required: true,
  },
  calories: {
    type: Number,
    required: true,
  },
}, { timestamps: true });

export default mongoose.models.FoodLog || mongoose.model('FoodLog', FoodLogSchema);
