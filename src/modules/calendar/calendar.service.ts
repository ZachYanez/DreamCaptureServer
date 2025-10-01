import mongoose from 'mongoose';
import { Dream } from '@modules/dreams/dream.model.js';

export async function getMonthlySummary(userId: string, month: string) {
  const target = month ? new Date(month) : new Date();
  const start = new Date(target.getFullYear(), target.getMonth(), 1);
  const end = new Date(target.getFullYear(), target.getMonth() + 1, 0, 23, 59, 59, 999);

  const results = await Dream.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        dreamDate: { $gte: start, $lte: end },
        deletedAt: { $exists: false },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$dreamDate' },
          month: { $month: '$dreamDate' },
          day: { $dayOfMonth: '$dreamDate' },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        date: {
          $dateFromParts: {
            year: '$_id.year',
            month: '$_id.month',
            day: '$_id.day',
          },
        },
        count: 1,
        _id: 0,
      },
    },
    { $sort: { date: 1 } },
  ]);

  return results.map((item) => ({
    date: item.date,
    count: item.count,
  }));
}
