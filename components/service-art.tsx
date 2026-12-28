import { Check } from "lucide-react";

const line = "rounded-full bg-input/50";

/** Small drawings of each kind of work. Decorative: the text next to them says it all. */
export function ServiceArt({ index }: { index: number }) {
  return (
    <div aria-hidden className="relative h-64 overflow-hidden md:h-72">
      {[<Dashboard key={0} />, <Api key={1} />, <Phone key={2} />, <Pipeline key={3} />][index]}
    </div>
  );
}

function Dashboard() {
  return (
    <div className="absolute inset-x-8 top-8 flex h-80 overflow-hidden rounded-lg border border-input bg-background">
      <div className="grid w-1/5 content-start gap-4 border-e border-border p-4">
        {[70, 90, 55, 80, 60].map((w, i) => <span key={i} className={`h-2 ${i === 1 ? "rounded-full bg-brass" : line}`} style={{ width: `${w}%` }} />)}
      </div>
      <div className="flex-1 p-5">
        <div className="grid grid-cols-3 gap-3">
          {[60, 40, 75].map((w) => <div key={w} className="grid gap-3 rounded-md bg-card p-3"><span className={`h-1.5 w-1/2 ${line}`} /><span className="h-3 rounded-full bg-steel" style={{ width: `${w}%` }} /></div>)}
        </div>
        <div className="mt-4 flex h-32 items-end gap-2 rounded-md bg-card px-4 pt-4 md:gap-4">
          {[35, 55, 45, 72, 60, 84, 100].map((h, i) => <span key={i} className={`flex-1 rounded-t-sm ${i === 6 ? "bg-brass" : "bg-steel"}`} style={{ height: `${h}%` }} />)}
        </div>
      </div>
    </div>
  );
}

function Api() {
  return (
    <div dir="ltr" lang="en" className="absolute inset-x-8 top-8 h-80 rounded-lg border border-input bg-background p-5 font-mono text-sm leading-7">
      <p><span className="font-semibold text-primary">GET</span> /api/orders/1</p>
      <p className="mb-3 text-muted-foreground">200 OK</p>
      <pre className="font-mono text-muted-foreground">{`{\n  "status": "paid",\n  "items": 3,\n  "delivery": "Najaf"\n}`}</pre>
    </div>
  );
}

function Phone() {
  return (
    <div className="absolute inset-x-0 top-8 mx-auto h-96 w-52 rounded-[2rem] border-4 border-input bg-background p-4">
      <span className="mx-auto mb-5 block h-1.5 w-14 rounded-full bg-input" />
      <div className="mb-4 h-20 rounded-xl bg-steel p-4"><span className="block h-2 w-1/2 rounded-full bg-white/50" /><span className="mt-3 block h-3 w-3/4 rounded-full bg-white" /></div>
      {[0, 1, 2].map((i) => <div key={i} className="mb-3 flex items-center gap-3"><span className={`size-9 rounded-lg ${i === 0 ? "bg-brass" : "bg-card"}`} /><span className={`h-2 flex-1 ${line}`} /></div>)}
    </div>
  );
}

function Pipeline() {
  return (
    <div dir="ltr" lang="en" className="absolute inset-x-8 top-1/2 flex -translate-y-1/2 items-center">
      {["push", "test", "build", "live"].map((step, i) => (
        <div key={step} className="flex flex-1 items-center last:flex-none">
          <div className="grid justify-items-center gap-3">
            <span className={`grid size-12 place-items-center rounded-lg border md:size-16 ${i === 3 ? "border-brass bg-brass text-[#0a1730]" : "border-input bg-background text-primary"}`}><Check /></span>
            <span className="font-mono text-sm text-foreground">{step}</span>
          </div>
          {i < 3 && <span className="mx-2 mb-8 h-0.5 flex-1 bg-input" />}
        </div>
      ))}
    </div>
  );
}
