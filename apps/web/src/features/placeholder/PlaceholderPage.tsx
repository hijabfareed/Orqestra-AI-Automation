import { Construction } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { EmptyState } from '@/components/EmptyState';
import { ALL_NAV_ITEMS } from '@/app/navigation';

/** Honest placeholder for modules that are scheduled for a later roadmap phase. */
export function PlaceholderPage() {
  const { pathname } = useLocation();
  const item = ALL_NAV_ITEMS.find((i) => i.path === pathname);
  if (!item) {
    return <EmptyState icon={Construction} title="Page not found" description="This page does not exist." />;
  }
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-4 text-2xl font-semibold">{item.label}</h1>
      <EmptyState
        icon={item.icon}
        title={`Planned for Phase ${item.phase}`}
        description={`${item.description} This module has not been built yet; see docs/development-roadmap.md.`}
      />
    </div>
  );
}
