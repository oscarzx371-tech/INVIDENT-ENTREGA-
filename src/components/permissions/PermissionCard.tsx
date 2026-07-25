interface PermissionCardProps {
  icon: string;
  title: string;
  description: string;
}

export function PermissionCard({ icon, title, description }: PermissionCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-slate-800/60 p-4">
      <span aria-hidden="true" className="text-3xl leading-none">
        {icon}
      </span>
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <p className="mt-1 text-slate-300">{description}</p>
      </div>
    </div>
  );
}
