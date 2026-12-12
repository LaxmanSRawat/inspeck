// Scaffold placeholder. S1 (home + Sign in with Bilt) replaces this once the plan is approved.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
      <span className="rise flex items-center gap-2.5 rounded-full border border-line px-3.5 py-1.5 text-sm text-muted-foreground">
        <span className="pulse-dot size-2 rounded-full bg-mint" />
        Live from NYC Open Data · HPD · 311 · DOB
      </span>
      <h1 className="rise font-heading text-6xl leading-none">
        Moving to New York?
        <br />
        <em className="text-mint">We&apos;ve got your back.</em>
      </h1>
      <p className="rise max-w-xl text-lg text-muted-foreground">Scaffold build. Screens arrive next.</p>
    </main>
  );
}
