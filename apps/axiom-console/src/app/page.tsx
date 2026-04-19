'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const Home = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const primaryRamp = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

  return (
    <main className="flex min-h-screen flex-col items-center p-12 space-y-12">
      {/* Header & Toggle */}
      <div className="flex w-full max-w-4xl justify-between items-center border-b border-border-subtle pb-6">
        <div>
          <h1 className="text-3xl font-bold font-sans">Axiom Design System</h1>
          <p className="text-foreground-muted font-mono text-sm">Theme: {theme}</p>
        </div>
        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors font-medium"
        >
          Toggle Theme
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full max-w-4xl">
        {/* Primary Color Ramp Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Primary Ramp (Axiom Purple)</h2>
          <div className="grid grid-cols-1 gap-2">
            {primaryRamp.map((weight) => (
              <div
                key={weight}
                className="flex items-center justify-between p-3 rounded-lg border border-border-subtle"
                style={{ backgroundColor: `hsl(var(--primary-${weight}))` }}
              >
                <span className="font-mono text-xs mix-blend-difference text-white">
                  primary-{weight}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Foundation Tokens Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Foundation Tokens</h2>
          <div className="space-y-4">
            <div className="p-6 bg-background-secondary border border-border-subtle rounded-xl space-y-2">
              <p className="font-medium text-foreground">Background Secondary</p>
              <p className="text-sm text-foreground-muted">
                Uses border-border-subtle (8% opacity in dark)
              </p>
            </div>

            <div className="p-6 bg-background-tertiary border-2 border-border-strong rounded-xl space-y-2">
              <p className="font-medium text-foreground">Background Tertiary</p>
              <p className="text-sm text-foreground-disabled">
                Uses border-border-strong and text-disabled
              </p>
            </div>

            <div className="flex gap-4">
              <div className="h-12 w-12 bg-success rounded-full flex items-center justify-center text-white text-[10px]">
                Success
              </div>
              <div className="h-12 w-12 bg-error rounded-full flex items-center justify-center text-white text-[10px]">
                Error
              </div>
              <div className="h-12 w-12 bg-warning rounded-full flex items-center justify-center text-white text-[10px]">
                Warning
              </div>
              <div className="h-12 w-12 bg-info rounded-full flex items-center justify-center text-white text-[10px]">
                Info
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Home;
