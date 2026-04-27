'use client';

import {useState, useTransition} from 'react';
import {useRouter} from 'next/navigation';

export function UserRoleSelect({userId, role}: {userId: string; role: 'ADMIN' | 'CUSTOMER'}) {
  const router = useRouter();
  const [value, setValue] = useState(role);
  const [pending, startTransition] = useTransition();

  function update(next: 'ADMIN' | 'CUSTOMER') {
    setValue(next);
    startTransition(async () => {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({userId, role: next})
      });
      if (response.ok) {
        router.refresh();
      } else {
        setValue(role);
      }
    });
  }

  return (
    <select
      value={value}
      onChange={(event) => update(event.target.value as 'ADMIN' | 'CUSTOMER')}
      disabled={pending}
      className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700"
    >
      <option value="CUSTOMER">CUSTOMER</option>
      <option value="ADMIN">ADMIN</option>
    </select>
  );
}
