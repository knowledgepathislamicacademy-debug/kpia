"use client";

import { Search as SearchIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

interface SearchInputProps {
  placeholder: string;
  label?: string;
  paramName?: string;
  debounceMs?: number;
}

export function SearchInput({
  placeholder,
  label = "Search",
  paramName = "q",
  debounceMs = 300,
}: SearchInputProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    const trimmed = term.trim().slice(0, 80);
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");

    if (trimmed) {
      params.set(paramName, trimmed);
    } else {
      params.delete(paramName);
    }

    const queryString = params.toString();
    replace(queryString ? `${pathname}?${queryString}` : pathname);
  }, debounceMs);

  return (
    <div className="relative flex flex-1 flex-col gap-1.5">
      <label
        htmlFor={`search-${paramName}`}
        className="text-xs font-semibold text-muted-foreground"
      >
        {label}
      </label>
      <div className="relative">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={`search-${paramName}`}
          type="search"
          maxLength={80}
          onChange={(event) => handleSearch(event.target.value)}
          defaultValue={searchParams.get(paramName)?.toString() ?? ""}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
    </div>
  );
}
