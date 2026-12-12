import { db } from '@/lib/db';
import { endpoint } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const GET = endpoint(async () => {
  await requireUser(['ADMIN']);
  const [users, seniors, caregivers, dogs, bookings, activeBookings, reports, walks, swaps, shelters, volunteering, completed, settings] = await Promise.all([
    db.user.count(), db.user.count({ where: { role: 'SENIOR' } }), db.caregiver.count(), db.dog.count(), db.booking.count(),
    db.booking.count({ where: { status: { in: ['REQUESTED','ACCEPTED','CONFIRMED','IN_PROGRESS'] } } }),
    db.report.count({ where: { status: 'OPEN' } }), db.walk.count(), db.swapRequest.count(), db.shelter.count({ where: { verifiedAt: { not: null } } }),
    db.volunteerRecord.aggregate({ where: { status: 'COMPLETED' }, _sum: { hours: true } }),
    db.booking.aggregate({ where: { status: 'COMPLETED' }, _sum: { totalGrosze: true, platformGrosze: true } }),
    db.setting.findMany(),
  ]);
  return Response.json({ stats: { users, seniors, caregivers, dogs, bookings, activeBookings, reports, walks, swaps, shelters, volunteerHours: volunteering._sum.hours ?? 0, gmvGrosze: completed._sum.totalGrosze ?? 0, revenueGrosze: completed._sum.platformGrosze ?? 0, revenueCollectedGrosze: 0 }, settings, demo: process.env.DEMO_MODE === 'true' });
});
