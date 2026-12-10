import {
  ChartPieSliceIcon,
  DownloadSimpleIcon,
  HardDrivesIcon,
  PencilSimpleLineIcon,
  PlusIcon,
  TargetIcon,
  UserCircleMinusIcon,
} from "@phosphor-icons/react/ssr"
import { ButtonLink } from "@/components/ui/Button"
import Card from "@/components/ui/Card"
import CategoryIcon, { categoryColorVar } from "@/components/ui/CategoryIcon"
import Guilloche from "@/components/ui/Guilloche"
import Meter from "@/components/ui/Meter"
import { LedgerRule } from "@/components/ui/PageHeader"

const features = [
  {
    icon: PencilSimpleLineIcon,
    title: "Log it in seconds",
    text: "Amount, category, what it was. Add payment method, tags and notes when you want more detail.",
  },
  {
    icon: TargetIcon,
    title: "Know what is left",
    text: "Set a monthly budget and see exactly how much you can still spend each day.",
  },
  {
    icon: ChartPieSliceIcon,
    title: "See where it went",
    text: "Monthly trend, category split and your biggest expenses, all from your own entries.",
  },
]

const promises = [
  { icon: HardDrivesIcon, title: "Stays on your device", text: "Saved in your browser, never uploaded." },
  { icon: UserCircleMinusIcon, title: "No signup", text: "No account, no email, no tracking." },
  { icon: DownloadSimpleIcon, title: "Yours to take", text: "Export a spreadsheet or a full backup anytime." },
]

const sample = [
  { name: "Food", amount: "₹4,210", pct: 38 },
  { name: "Transport", amount: "₹2,640", pct: 24 },
  { name: "Bills", amount: "₹1,980", pct: 18 },
]

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <Guilloche className="pointer-events-none absolute inset-0 h-full w-full text-ink opacity-[0.06]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div>
            <p className="mb-4 text-base font-semibold text-saffron-text">
              <span className="font-deva text-lg" lang="hi">हिसाब</span>
              <span className="mx-2 text-line" aria-hidden="true">·</span>
              An expense tracker made for India
            </p>
            <h1 className="font-display text-5xl font-semibold leading-[1.02] text-ink sm:text-6xl">
              Know where every rupee goes.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-muted">
              Write down what you spend, set a monthly budget and always know how much is left.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/expenses#add-expense" size="lg">
                <PlusIcon size={20} weight="bold" aria-hidden="true" />
                Add your first expense
              </ButtonLink>
              <ButtonLink href="/dashboard" size="lg" variant="secondary">
                Open dashboard
              </ButtonLink>
            </div>
          </div>

          {/* A static preview of the dashboard, with sample numbers */}
          <Card className="relative shadow-[0_20px_50px_-20px_rgba(26,35,64,0.25)]" padded={false}>
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-ink-muted">Spent in December</p>
                <span className="rounded-full bg-sunken px-2 py-0.5 text-xs font-semibold text-ink-muted">Example</span>
              </div>
              <p className="num mt-1 text-5xl text-ink">₹11,060</p>
              <div className="mt-5 flex items-baseline justify-between text-sm">
                <span className="font-medium text-good">₹3,940 left of ₹15,000</span>
                <span className="text-ink-muted">
                  <span className="num text-ink">₹197</span>/day
                </span>
              </div>
              <Meter value={0.74} status="ok" label="Example budget used" className="mt-2" />
            </div>
            <LedgerRule />
            <ul className="space-y-4 p-6">
              {sample.map((c) => (
                <li key={c.name} className="flex items-center gap-3">
                  <CategoryIcon category={c.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-ink">{c.name}</span>
                      <span className="num text-ink">{c.amount}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-sunken">
                      <div className="h-full rounded-full" style={{ width: `${c.pct * 2}%`, background: categoryColorVar(c.name) }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="features-heading">
        <h2 id="features-heading" className="sr-only">
          What you can do
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="h-full">
                <span className="mb-4 inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] bg-ink text-saffron">
                  <Icon size={22} weight="duotone" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="privacy-heading">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 id="privacy-heading" className="font-display text-2xl font-semibold text-ink">
            Private by design
          </h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {promises.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <Icon size={24} className="mt-0.5 shrink-0 text-good" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">{title}</p>
                  <p className="text-ink-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
