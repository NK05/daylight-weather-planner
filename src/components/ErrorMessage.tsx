type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div
      className="min-h-[34rem] rounded-lg border border-white/65 bg-white/84 p-6 text-red-900 shadow-[0_34px_100px_-52px_rgba(15,23,42,0.9)] backdrop-blur-2xl sm:p-8"
      role="alert"
    >
      <div className="flex max-w-lg gap-4">
        <div className="flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 8v5m0 4h.01M10.3 4.8 2.7 18a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 4.8a2 2 0 0 0-3.4 0Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-500">
            Search unavailable
          </p>
          <p className="mt-2 text-xl font-semibold tracking-normal text-slate-950">
            Weather lookup failed
          </p>
          <p className="mt-2 max-w-md text-sm leading-6 text-red-800">{message}</p>
        </div>
      </div>
    </div>
  );
}
