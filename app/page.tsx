import Link from "next/link";
import { Plus, Wallet, TrendingUp, PieChart, Shield, HardDrive, Download, UserX } from "lucide-react";

const features = [
  {
    icon: Wallet,
    title: "Log it in seconds",
    text: "Amount, category, what it was. Add payment method, tags and notes when you want more detail.",
  },
  {
    icon: TrendingUp,
    title: "Know what is left",
    text: "Set a monthly budget and see exactly how much you can still spend each day.",
  },
  {
    icon: PieChart,
    title: "See where it went",
    text: "Monthly trend, category split and your biggest expenses, all from your own entries.",
  },
];

const promises = [
  { icon: HardDrive, title: "Stays on your device", text: "Saved in your browser, never uploaded." },
  { icon: UserX, title: "No signup", text: "No account, no email, no tracking." },
  { icon: Download, title: "Yours to take", text: "Export a spreadsheet or a full backup anytime." },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 cyber-grid opacity-30"></div>
        <div className="aurora-layer"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Hero: the wordmark is the one loud element on the page */}
        <section className="pt-14 pb-12 sm:pt-20 sm:pb-16 text-center">
          <p className="font-rajdhani font-semibold text-base text-cyan-200/90 mb-4">
            An expense tracker made for India, in rupees
          </p>
          <h1 className="text-5xl xs:text-6xl sm:text-7xl lg:text-8xl font-bungee holographic leading-none">
            RUPEEMATE
          </h1>
          <p className="mt-6 text-lg sm:text-xl font-rajdhani text-cyan-100/85 max-w-xl mx-auto leading-relaxed">
            Write down what you spend, set a monthly budget and always know how much is left.
          </p>

          <div className="mt-8 flex flex-col xs:flex-row gap-3 justify-center items-center">
            <Link
              href="/expenses#add-expense"
              className="w-full xs:w-auto inline-flex items-center justify-center gap-2 min-h-13 px-7 rounded-xl bg-cyan-400 text-black font-rajdhani font-bold text-lg hover:bg-cyan-300 shadow-[0_0_32px_rgba(0,245,255,0.35)] transition-colors"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              Add an expense
            </Link>
            <Link
              href="/dashboard"
              className="w-full xs:w-auto inline-flex items-center justify-center min-h-13 px-6 rounded-xl border border-cyan-400/30 text-cyan-100 font-rajdhani font-semibold text-lg hover:bg-cyan-400/10 transition-colors"
            >
              Open dashboard
            </Link>
          </div>
        </section>

        {/* What it does */}
        <section aria-labelledby="features-heading" className="max-w-5xl mx-auto">
          <h2 id="features-heading" className="sr-only">What RupeeMate does</h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="holo-card p-6 rounded-2xl border border-cyan-400/15">
                <div className="w-11 h-11 rounded-xl bg-cyan-400/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-cyan-300" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-orbitron font-bold text-cyan-100 mb-2">{title}</h3>
                <p className="font-rajdhani text-base text-cyan-100/75 leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Privacy: plain statements, no cards competing with the features */}
        <section aria-labelledby="privacy-heading" className="max-w-5xl mx-auto mt-12 pb-16">
          <h2 id="privacy-heading" className="text-lg font-orbitron font-bold text-cyan-100 mb-5 text-center">
            Private by design
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {promises.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-cyan-300 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-rajdhani font-bold text-base text-cyan-50">{title}</p>
                  <p className="font-rajdhani text-base text-cyan-100/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-10 font-rajdhani text-base text-cyan-100/75 flex items-center justify-center gap-2">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>
              Read exactly what happens to your data on the{" "}
              <Link href="/privacy" className="text-cyan-300 underline underline-offset-2">privacy page</Link>
            </span>
          </p>
        </section>
      </div>
    </div>
  );
}
