export function ComingSoon({
  title,
  phase,
  description,
}: {
  title: string;
  phase: string;
  description: string;
}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">{title}</h1>
      <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white p-8">
        <p className="text-sm font-medium text-zinc-900">Llega en la {phase}</p>
        <p className="mt-1 text-sm text-zinc-500">{description}</p>
      </div>
    </div>
  );
}
