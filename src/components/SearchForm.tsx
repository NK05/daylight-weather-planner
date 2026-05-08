"use client";

import type { FormEvent } from "react";

type SearchFormProps = {
  value: string;
  isLoading: boolean;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
};

export function SearchForm({ value, isLoading, onChange, onSubmit }: SearchFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    onSubmit(value);
  }

  return (
    <form
      aria-busy={isLoading}
      className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
      onSubmit={handleSubmit}
    >
      <div className="min-w-0">
        <label
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-700"
          htmlFor="city-search"
        >
          City
        </label>
        <div className="relative mt-2">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="m21 21-4.2-4.2m2.2-5.3a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
          <input
            autoComplete="address-level2"
            className="block h-[50px] w-full rounded-lg border border-white/80 bg-white/95 py-3 pl-10 pr-4 text-base font-medium text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_26px_-20px_rgba(15,23,42,0.7)] outline-none transition duration-200 placeholder:font-normal placeholder:text-slate-500 hover:border-slate-300 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-100"
            id="city-search"
            name="city"
            onChange={(event) => onChange(event.target.value)}
            placeholder="Harare"
            type="search"
            value={value}
          />
        </div>
      </div>

      <button
        className="inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 text-sm font-semibold text-white shadow-[0_18px_34px_-24px_rgba(15,23,42,0.95)] transition duration-200 hover:-translate-y-0.5 hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
        disabled={isLoading}
        aria-label={isLoading ? "Searching for weather" : "Search for weather"}
        type="submit"
      >
        {isLoading ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
          />
        ) : (
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="m5 12 5 5L20 7"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        )}
        {isLoading ? "Searching" : "Search"}
      </button>
    </form>
  );
}
