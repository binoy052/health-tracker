import mongoose from 'mongoose';

const WaterLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amountMl: {
    type: Number,
    required: true,
  },
}, { timestamps: true });

export default mongoose.models.WaterLog || mongoose.model('WaterLog', WaterLogSchema);
