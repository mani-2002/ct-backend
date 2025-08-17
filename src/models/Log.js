import mongoose from 'mongoose';

const logSchema = new mongoose.Schema(
  {
    device_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true, index: true },
    event: { type: String, required: true, trim: true },
    value: { type: Number, default: null },
    timestamp: { type: Date, default: () => new Date(), index: true }
  },
  { timestamps: true }
);

export const Log = mongoose.model('Log', logSchema);
