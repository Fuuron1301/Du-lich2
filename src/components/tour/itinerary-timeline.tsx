import {Clock} from 'lucide-react';

type Item = {
  id: string;
  day: number;
  time: string;
  title: string;
  description: string;
};

export function ItineraryTimeline({items, dayLabel}: {items: Item[]; dayLabel: string}) {
  if (items.length === 0) {
    return null;
  }

  const grouped = new Map<number, Item[]>();
  for (const item of items) {
    const list = grouped.get(item.day) ?? [];
    list.push(item);
    grouped.set(item.day, list);
  }

  const days = Array.from(grouped.entries()).sort(([a], [b]) => a - b);

  return (
    <ol className="relative space-y-8 border-l-2 border-dashed border-brand-100 pl-6">
      {days.map(([day, dayItems]) => (
        <li key={day} className="relative">
          <span className="absolute -left-[33px] top-0 grid size-12 place-items-center rounded-full bg-brand-600 text-sm font-black text-white shadow-soft ring-4 ring-white">
            {dayLabel}
            <br />
            {day}
          </span>
          <div className="mt-1 space-y-3 pl-2">
            {dayItems.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-brand-700">
                  <Clock className="size-4" /> {item.time}
                </div>
                <h3 className="mt-2 text-lg font-black text-slate-950">{item.title}</h3>
                <p className="mt-2 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
