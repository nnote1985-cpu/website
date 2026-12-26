import { Plus, Minus } from 'lucide-react';

interface Props {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  alwaysCollapsible?: boolean;
}

export default function CollapsibleSection({ label, children, defaultOpen = false, alwaysCollapsible = false }: Props) {
  const summary = (
    <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-4 bg-white border-b border-slate-100 [&::-webkit-details-marker]:hidden">
      <span className="text-xs font-black uppercase tracking-widest text-[#1a2d6b]">{label}</span>
      <span className="w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors border-[#e53935] text-[#e53935] group-open:border-[#1a2d6b] group-open:text-[#1a2d6b]">
        <Plus size={14} aria-hidden="true" className="group-open:hidden" />
        <Minus size={14} aria-hidden="true" className="hidden group-open:block" />
      </span>
    </summary>
  );

  // Keep the FAQ natively collapsible at every viewport size.
  if (alwaysCollapsible) {
    return <details className="group" open={defaultOpen}>{summary}{children}</details>;
  }

  // A sibling panel stays visible on desktop even when the mobile toggle is closed.
  return (
    <div>
      <details className="group peer md:hidden" open={defaultOpen}>{summary}</details>
      <div className="hidden peer-open:block md:block">{children}</div>
    </div>
  );
}
