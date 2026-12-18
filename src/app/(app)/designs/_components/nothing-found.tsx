import { ArrowLeftIcon, SearchIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/cards";

/**
 * Figma: My designs – nothing found. The same message is used for search in Generated batches, Orders and Payments.
 * `what` is the plural noun, e.g. "designs" or "batches".
 */
export function NothingFound({ query, what, onClear }: { query: string; what: string; onClear: () => void }) {
  return (
    <EmptyState
      icon={<SearchIcon size={38} className="text-teal-500" />}
      title="Nothing found"
      text={
        <>
          No {what} match “{query}”. Try another word or clear the search.
        </>
      }
      className="[&>p]:max-w-none"
      actions={
        <Button variant="outline" iconLeft={<ArrowLeftIcon />} onClick={onClear}>
          Clear search
        </Button>
      }
    />
  );
}
