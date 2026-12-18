"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { AvailabilityFilter, Category, ProductFilters } from "@/types/catalog";

const AVAILABILITY_OPTIONS: { value: AvailabilityFilter | undefined; label: string }[] = [
  { value: undefined, label: "Any availability" },
  { value: "available", label: "In stock now" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
];

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-line pb-6 last:border-0 last:pb-0">
      <legend className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function OptionButton({
  selected,
  onClick,
  children,
  count,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition",
        selected ? "bg-brand-100 font-semibold text-brand-900" : "text-ink hover:bg-brand-50",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-full border",
            selected ? "border-brand-700 bg-brand-700 text-white" : "border-brand-300 bg-white",
          )}
        >
          {selected && <Check className="size-3" strokeWidth={3} />}
        </span>
        <span className="truncate">{children}</span>
      </span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </button>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm hover:bg-brand-50">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-brand-700"
      />
    </label>
  );
}

export function ShopFilters({
  filters,
  categories,
  categoriesLoading,
  onChange,
  onClear,
  activeCount,
}: {
  filters: ProductFilters;
  categories: Category[];
  categoriesLoading: boolean;
  onChange: (changes: Partial<ProductFilters>) => void;
  onClear: () => void;
  activeCount: number;
}) {
  const applyPrice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => {
      const raw = String(form.get(name) ?? "").trim();
      const value = Number(raw);
      return raw === "" || !Number.isFinite(value) || value < 0 ? undefined : value;
    };
    let minPrice = read("minPrice");
    let maxPrice = read("maxPrice");
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      [minPrice, maxPrice] = [maxPrice, minPrice];
    }
    onChange({ minPrice, maxPrice });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-sans text-base font-bold text-ink">Filters</h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            Clear all
          </button>
        )}
      </div>

      <FilterGroup title="Category">
        <div role="radiogroup" aria-label="Category" className="space-y-1">
          <OptionButton
            selected={!filters.category}
            onClick={() => onChange({ category: undefined })}
          >
            All categories
          </OptionButton>
          {categoriesLoading
            ? Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="mx-3 my-2 h-4 animate-pulse rounded-full bg-brand-100/70" />
              ))
            : categories.map((category) => (
                <OptionButton
                  key={category.id}
                  selected={filters.category === category.slug || filters.category === category.id}
                  onClick={() => onChange({ category: category.slug })}
                  count={category.productCount}
                >
                  {category.name}
                </OptionButton>
              ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price (৳)">
        <form
          key={`${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`}
          onSubmit={applyPrice}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-medium text-muted">
              Min
              <input
                name="minPrice"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                defaultValue={filters.minPrice ?? ""}
                placeholder="0"
                className="mt-1 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
              />
            </label>
            <label className="text-xs font-medium text-muted">
              Max
              <input
                name="maxPrice"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                defaultValue={filters.maxPrice ?? ""}
                placeholder="Any"
                className="mt-1 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
              />
            </label>
          </div>
          <Button type="submit" variant="outline" size="sm" fullWidth>
            Apply price
          </Button>
        </form>
      </FilterGroup>

      <FilterGroup title="Availability">
        <div role="radiogroup" aria-label="Availability" className="space-y-1">
          {AVAILABILITY_OPTIONS.map((option) => (
            <OptionButton
              key={option.label}
              selected={filters.availability === option.value}
              onClick={() => onChange({ availability: option.value })}
            >
              {option.label}
            </OptionButton>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Offers">
        <Toggle
          label="On sale only"
          checked={Boolean(filters.discounted)}
          onChange={(checked) => onChange({ discounted: checked || undefined })}
        />
        <Toggle
          label="Featured only"
          checked={Boolean(filters.featured)}
          onChange={(checked) => onChange({ featured: checked || undefined })}
        />
      </FilterGroup>
    </div>
  );
}
