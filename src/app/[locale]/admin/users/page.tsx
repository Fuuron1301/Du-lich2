import {getTranslations} from 'next-intl/server';
import {prisma} from '@/lib/prisma';
import {UserRoleSelect} from '@/components/admin/user-role-select';
import type {Locale} from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage({params}: {params: {locale: Locale}}) {
  const t = await getTranslations({locale: params.locale, namespace: 'admin'});
  const users = await prisma.user.findMany({
    orderBy: {createdAt: 'desc'},
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      _count: {select: {bookings: true}}
    }
  });

  return (
    <div>
      <h1 className="text-3xl font-black text-slate-950">{t('users')}</h1>
      <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">{t('name')}</th>
              <th className="px-5 py-4">{t('email')}</th>
              <th className="px-5 py-4">{t('bookingsCount')}</th>
              <th className="px-5 py-4">{t('joined')}</th>
              <th className="px-5 py-4">{t('role')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-5 py-4 font-bold text-slate-950">{user.name}</td>
                <td className="px-5 py-4 text-slate-700">{user.email}</td>
                <td className="px-5 py-4 text-slate-700">{user._count.bookings}</td>
                <td className="px-5 py-4 text-slate-500">{new Intl.DateTimeFormat(params.locale, {dateStyle: 'short'}).format(user.createdAt)}</td>
                <td className="px-5 py-4">
                  <UserRoleSelect userId={user.id} role={user.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
