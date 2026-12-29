"use client";

interface UserPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function UserPagination({
  page,
  pageSize,
  total,
  itemLabel = "users",
  onPageChange,
  onPageSizeChange,
}: UserPaginationProps) {
  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize)
  );

  const start = total === 0
    ? 0
    : (page - 1) * pageSize + 1;

  const end = Math.min(page * pageSize, total);

  const buttonClass =
    "rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4">

      <p className="text-xs text-slate-500">
        Showing {start} to {end} of {total} {itemLabel}
      </p>

      <div className="flex items-center gap-2 flex-wrap">

        <select
          aria-label={`${itemLabel} per page`}
          value={pageSize}
          onChange={(event) =>
            onPageSizeChange(Number(event.target.value))
          }
          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-emerald-500"
        >
          <option value={10}>10 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>

        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={buttonClass}
        >
          Previous
        </button>

        <span className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={buttonClass}
        >
          Next
        </button>

      </div>
    </div>
  );
}
