import { useState } from 'react';

/**
 * Tracks tiles currently playing their 3D exit animation before removal.
 */
export function useAnimatedDelete(
  onDelete: (id: string) => Promise<void>,
  durationMs = 360
) {
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const triggerDelete = (id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id));
    window.setTimeout(() => {
      void onDelete(id).finally(() => {
        setDeletingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      });
    }, durationMs);
  };

  const isDeleting = (id: string) => deletingIds.has(id);

  return { triggerDelete, isDeleting };
}
