function VehicleCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-[16/10] bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="flex justify-between">
          <div className="h-4 w-16 rounded bg-slate-200" />
          <div className="h-4 w-12 rounded-full bg-slate-200" />
        </div>
        <div className="h-6 w-2/3 rounded bg-slate-200" />
        <div className="h-6 w-1/2 rounded bg-slate-200" />
        <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
        </div>
        <div className="h-10 w-full rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

export default VehicleCardSkeleton;