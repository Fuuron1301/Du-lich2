import {Star} from 'lucide-react';

type Review = {rating: number};

export function ReviewSummary({rating, reviewCount, reviews, label}: {rating: number; reviewCount: number; reviews: Review[]; label: string}) {
  const buckets = [5, 4, 3, 2, 1];
  const counts = buckets.map((stars) => reviews.filter((review) => review.rating === stars).length);
  const totalRated = counts.reduce((sum, count) => sum + count, 0) || 1;

  return (
    <div className="grid gap-6 rounded-2xl bg-cyan-50 p-5 sm:grid-cols-[180px_1fr]">
      <div className="text-center">
        <p className="text-5xl font-black text-slate-950">{rating.toFixed(1)}</p>
        <div className="mt-1 inline-flex items-center gap-1 text-amber-500">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className={`size-4 ${star <= Math.round(rating) ? 'fill-amber-400' : 'text-amber-200'}`} />
          ))}
        </div>
        <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
          {reviewCount} {label}
        </p>
      </div>
      <ul className="space-y-2">
        {buckets.map((stars, index) => {
          const count = counts[index];
          const percent = Math.round((count / totalRated) * 100);
          return (
            <li key={stars} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
              <span className="w-8 text-right">{stars}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-amber-400" style={{width: `${percent}%`}} />
              </div>
              <span className="w-10 text-right text-xs text-slate-500">{count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
