import React from 'react';

interface AppErrorFallbackProps {
  error: unknown;
  resetErrorBoundary: () => void;
}

/**
 * 本地错误兜底页，替代 @lark-apaas/client-toolkit 的 ErrorRender
 * （后者会从 bytednsdoc.com 加载平台错误插图）。
 */
export default function AppErrorFallback({ error, resetErrorBoundary }: AppErrorFallbackProps) {
  const detail = error instanceof Error ? error.message : '';
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <p className="font-display text-4xl">Something went astray.</p>
      <p className="max-w-md text-base text-muted-foreground">
        This page could not be displayed. Please try again.
      </p>
      {detail ? (
        <p className="max-w-md break-words text-xs text-muted-foreground">{detail}</p>
      ) : null}
      <button
        type="button"
        onClick={resetErrorBoundary}
        className="rounded-full border border-primary px-5 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
