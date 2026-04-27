import {NextRequest, NextResponse} from 'next/server';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';
import {requireAdminRequest} from '@/lib/admin-auth';

const userUpdateSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['ADMIN', 'CUSTOMER'])
});

export async function GET(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const users = await prisma.user.findMany({
    orderBy: {createdAt: 'desc'},
    select: {id: true, email: true, name: true, role: true, createdAt: true, _count: {select: {bookings: true}}}
  });

  return NextResponse.json({users});
}

export async function PATCH(request: NextRequest) {
  const authError = requireAdminRequest(request);
  if (authError) return authError;

  const payload = userUpdateSchema.parse(await request.json());
  const user = await prisma.user.update({
    where: {id: payload.userId},
    data: {role: payload.role},
    select: {id: true, email: true, name: true, role: true}
  });

  return NextResponse.json({user});
}
