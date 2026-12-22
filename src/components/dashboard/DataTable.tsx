import { cn } from "@/lib/cn";

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "right";
}

/**
 * A table on wide screens; on phones every row becomes a card with labelled values, so
 * nothing needs sideways scrolling. Explicit roles keep it a table for screen readers.
 */
export function DataTable<T extends { id: string }>({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
}) {
  return (
    <table role="table" className="block w-full text-left text-sm lg:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="hidden lg:table-header-group">
        <tr role="row" className="border-b border-line">
          {columns.map((column) => (
            <th
              key={column.header}
              role="columnheader"
              scope="col"
              className={cn(
                "px-3 pb-3 text-xs font-semibold uppercase tracking-wide text-muted first:pl-0 last:pr-0",
                column.align === "right" && "text-right",
              )}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block space-y-3 lg:table-row-group">
        {rows.map((row) => (
          <tr
            key={row.id}
            role="row"
            className="block rounded-2xl border border-line p-4 lg:table-row lg:rounded-none lg:border-0 lg:border-b lg:p-0 lg:last:border-0"
          >
            {columns.map((column) => (
              <td
                key={column.header}
                role="cell"
                className={cn(
                  "flex items-center justify-between gap-4 py-1.5 lg:table-cell lg:px-3 lg:py-4 lg:align-middle lg:first:pl-0 lg:last:pr-0",
                  column.align === "right" && "lg:text-right",
                )}
              >
                <span aria-hidden className="shrink-0 text-xs font-semibold text-muted lg:hidden">
                  {column.header}
                </span>
                <div className="min-w-0 text-right [overflow-wrap:anywhere] lg:[text-align:inherit]">
                  {column.cell(row)}
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
