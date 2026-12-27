import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/domain';
import { DockSyncLogo } from '../components/DockSyncLogo';

type RoleTabKey = 'ADMIN' | 'DOCK_MANAGER' | 'CARRIER_REP';

const LIFECYCLE_STEPS = [
  {
    id: 1,
    title: 'Post a Dock Slot',
    actor: 'Dock Manager',
    tag: 'Schedule Setup',
    summary:
      'Warehouse staff create a bookable time window for a specific bay, choosing the dock type (Container, LTL Freight, Refrigerated, or Flatbed), vehicle capacity, and an optional approach photo.',
    detail:
      'Time conflicts are checked automatically so two slots never overlap on the same bay. Publish a draft slot whenever you are ready for carriers to book it.',
    accent: 'from-indigo-500 to-violet-500',
  },
  {
    id: 2,
    title: 'Search & Request',
    actor: 'Carrier Team',
    tag: 'Live Availability',
    summary:
      'Approved transport partners browse open windows across warehouses—filtering by date, keyword, dock type, and remaining space—then request a slot with their load reference and vehicle plate.',
    detail:
      'Availability updates right away whenever slots change or bookings are confirmed. Carriers only see published windows and their own company’s appointments.',
    accent: 'from-sky-500 to-cyan-500',
  },
  {
    id: 3,
    title: 'Confirm & Reserve',
    actor: 'Dock Manager',
    tag: 'Protected Capacity',
    summary:
      'The warehouse reviews pending requests and confirms or declines them. Every approval immediately reserves the bay spot and reduces remaining capacity for that window.',
    detail:
      'Even if two carriers request the last opening at the exact same moment, DockSync reserves the space for only one so your yard is never overbooked.',
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    id: 4,
    title: 'Gate Check-In',
    actor: 'Dock Manager',
    tag: 'Arrival Tracking',
    summary:
      'Once the appointment window begins, gate staff record whether the truck arrived on time, arrived late, or was a no-show. Carriers can also upload their proof of delivery directly to the booking.',
    detail:
      'Check-ins can only be logged once the scheduled time starts, and every recorded arrival automatically updates the carrier’s on-time performance score.',
    accent: 'from-amber-500 to-orange-500',
  },
  {
    id: 5,
    title: 'Review & Build Trust',
    actor: 'Both Sides',
    tag: 'Reliability Ratings',
    summary:
      'After the appointment wraps up, the carrier can rate the warehouse experience and the warehouse can rate the carrier—one honest review from each side per load.',
    detail:
      'Reviews stay fair and transparent. Warehouses cannot edit or remove feedback left about them; any unfair review can be flagged for an administrator to look into.',
    accent: 'from-rose-500 to-pink-500',
  },
];

const ROLE_GUIDES: Record<
  RoleTabKey,
  {
    title: string;
    subtitle: string;
    badgeLabel: string;
    color: string;
    badgeBg: string;
    steps: string[];
    dashboardHighlights: string[];
    safeguard: string;
  }
> = {
  ADMIN: {
    title: 'Platform Admin',
    subtitle: 'Oversees warehouses, carrier onboarding, team access, and network performance.',
    badgeLabel: 'Administrator',
    color: 'text-rose-600',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    steps: [
      'Sign up as a Platform Admin to unlock network-wide setup and visibility.',
      'Add each warehouse with its name, city, and local time zone.',
      'Add carrier companies and approve them before they begin booking slots.',
      'Watch overall dock utilization, pending carrier approvals, flagged reviews, and missed appointments.',
      'Filter team accounts by role and pause access whenever needed.',
    ],
    dashboardHighlights: [
      'Network-wide dock utilization overview',
      'Booking summary across every stage',
      'Carrier review, approval & suspension controls',
      'Team directory filtered by role with quick access control',
    ],
    safeguard:
      'Only Platform Admins can manage accounts and view schedules across every warehouse in your network.',
  },
  DOCK_MANAGER: {
    title: 'Dock Manager',
    subtitle: 'Runs the slot calendar, booking approvals, and gate arrivals for one warehouse.',
    badgeLabel: 'Warehouse Team',
    color: 'text-indigo-600',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    steps: [
      'Create a Dock Manager account linked to the Warehouse ID shared by your administrator.',
      'Open Dock Slots to post a bay window with dock type, capacity, schedule, and an optional photo.',
      'Publish draft slots whenever you are ready for carriers to see and book them.',
      'Open Approvals & Arrivals to confirm or decline incoming booking requests.',
      'When trucks arrive, mark each appointment as on time, late, or a no-show.',
    ],
    dashboardHighlights: [
      'Two-week view of bay capacity posted vs. booked',
      'Requests waiting for your confirmation',
      'Today’s expected truck arrivals and vehicle plates',
      'Your warehouse’s reliability rating and recent feedback',
    ],
    safeguard:
      'Once a booking is confirmed, its slot window is locked so carriers’ routes are never changed unexpectedly. Cancel confirmed bookings first if a window needs to move.',
  },
  CARRIER_REP: {
    title: 'Carrier Representative',
    subtitle: 'Finds open dock windows, reserves appointments, and submits delivery documents.',
    badgeLabel: 'Transport Partner',
    color: 'text-sky-600',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    steps: [
      'Create a Carrier Representative account using your approved Carrier Company ID.',
      'Use Search Slots to filter by warehouse, keyword, dock type, or open capacity.',
      'Request a booking by adding your load reference number and vehicle registration.',
      'Track confirmation status and cancel early if a route changes (late cancellations affect your score).',
      'Upload proof of delivery files directly to your booking and monitor your on-time score.',
    ],
    dashboardHighlights: [
      'Upcoming confirmed appointments with warehouse addresses',
      'Quick count of pending booking requests',
      'Your company’s live on-time arrival percentage',
      'Easy proof of delivery upload and document access',
    ],
    safeguard:
      'Transport partners see only published dock availability and their own company’s bookings—never private drafts or other carriers’ freight schedules.',
  },
};

const BAY_PREVIEW = [
  { bay: 'Bay 01', type: 'Container Bay', window: '08:00 – 10:00', used: 3, cap: 4, status: 'Open', tone: 'emerald' },
  { bay: 'Bay 02', type: 'Refrigerated Bay', window: '09:30 – 11:30', used: 2, cap: 2, status: 'Full', tone: 'rose' },
  { bay: 'Bay 03', type: 'LTL Freight Bay', window: '11:00 – 13:00', used: 1, cap: 3, status: 'Open', tone: 'sky' },
  { bay: 'Bay 04', type: 'Flatbed Bay', window: '13:30 – 15:30', used: 2, cap: 3, status: 'Filling fast', tone: 'amber' },
];

const PLATFORM_BENEFITS = [
  {
    title: 'Shared Live Schedule',
    desc: 'Warehouses publish available bays once and carriers view accurate openings instantly—no back-and-forth phone calls.',
  },
  {
    title: 'Zero Double Bookings',
    desc: 'Every confirmation locks the remaining space automatically so two trucks are never promised the same dock.',
  },
  {
    title: 'Gate Check-In & Proof of Delivery',
    desc: 'Track arrivals in real time and keep delivery PDFs and photos attached right next to each appointment.',
  },
  {
    title: 'Mutual Reliability Ratings',
    desc: 'Automatic on-time scores and balanced two-way reviews reward dependable warehouses and transport partners.',
  },
];

const QUICK_START_ITEMS = [
  {
    step: '01',
    title: 'Set up your admin account',
    desc: 'Register as a Platform Admin to configure warehouses, partners, and access in one place.',
  },
  {
    step: '02',
    title: 'Add a warehouse & carrier',
    desc: 'Create your first facility and transport company, then approve the carrier to enable bookings.',
  },
  {
    step: '03',
    title: 'Invite your team',
    desc: 'Share each Warehouse ID with dock managers and each Carrier ID with transport representatives.',
  },
  {
    step: '04',
    title: 'Book your first appointment',
    desc: 'Publish a dock window, submit a carrier request, confirm the slot, and upload proof of delivery.',
  },
];

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [activeRole, setActiveRole] = useState<RoleTabKey>('DOCK_MANAGER');

  const dashboardPath =
    user?.role === UserRole.ADMIN
      ? '/admin'
      : user?.role === UserRole.DOCK_MANAGER
        ? '/manager'
        : '/carrier';

  const currentStep = LIFECYCLE_STEPS[activeStep];
  const currentRole = ROLE_GUIDES[activeRole];

  return (
    <div className="bg-slate-50">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white ds-grid-dark">
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-6 animate-ds-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              Live Warehouse Scheduling &bull; Zero Double Bookings
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Zero gate queues.{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                Synchronized dock scheduling.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              DockSync replaces phone calls, spreadsheets, and missed ETAs with one shared live
              schedule for warehouses and transport carriers. Post bays, reserve slots safely, log
              arrivals, and track reliability automatically.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {user ? (
                <Link to={dashboardPath} className="ds-btn-primary px-6 py-3 text-base">
                  Open My Workspace →
                </Link>
              ) : (
                <>
                  <Link to="/register" className="ds-btn-primary px-6 py-3 text-base">
                    Get Started Free →
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-base font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
                  >
                    Sign In
                  </Link>
                </>
              )}
              <a
                href="#how-it-works"
                className="px-3 py-2 text-sm font-semibold text-sky-300 transition hover:text-sky-200"
              >
                See how it works ↓
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
              <div>
                <p className="text-2xl font-bold text-white">3 Teams</p>
                <p className="text-xs text-slate-400">Admin, Manager, Carrier</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-400">0</p>
                <p className="text-xs text-slate-400">Double-booked bays</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-sky-400">Real-Time</p>
                <p className="text-xs text-slate-400">On-time tracking</p>
              </div>
            </div>
          </div>

          {/* Live Bay Schedule Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative animate-ds-float rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl shadow-black/50 backdrop-blur">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-medium text-slate-300">
                    North Hub Warehouse — Today
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Live Preview
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {BAY_PREVIEW.map((item) => {
                  const pct = Math.round((item.used / item.cap) * 100);
                  const barColor =
                    item.tone === 'rose'
                      ? 'bg-rose-500'
                      : item.tone === 'amber'
                        ? 'bg-amber-400'
                        : item.tone === 'sky'
                          ? 'bg-sky-400'
                          : 'bg-emerald-400';
                  const pillColor =
                    item.tone === 'rose'
                      ? 'bg-rose-500/15 text-rose-300'
                      : item.tone === 'amber'
                        ? 'bg-amber-500/15 text-amber-300'
                        : item.tone === 'sky'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-emerald-500/15 text-emerald-300';

                  return (
                    <div
                      key={item.bay}
                      className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-slate-700"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white">
                            {item.bay}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">{item.type}</p>
                            <p className="text-[11px] text-slate-400">{item.window}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${pillColor}`}>
                            {item.status}
                          </span>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {item.used} of {item.cap} trucks
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-xs text-indigo-200">
                <span>Instant capacity protection enabled</span>
                <span className="font-semibold text-white">Zero overbooking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEM vs SOLUTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Why DockSync Exists
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Warehouses and carriers finally share one schedule
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            The real bottleneck isn&apos;t a shortage of docks—it&apos;s that neither side can see
            what the other knows.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-rose-200/80 bg-gradient-to-br from-white to-rose-50/50 p-7 shadow-sm">
            <span className="ds-badge bg-rose-100 text-rose-700">Without DockSync</span>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              Gate queues, guesswork &amp; detention fees
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="font-bold text-rose-500">✕</span>
                Trucks arrive unannounced and sit idle outside the gate for hours.
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-rose-500">✕</span>
                Coordinated over phone calls, emails, and disconnected spreadsheets.
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-rose-500">✕</span>
                Docks sit empty during quiet hours while carriers remain unaware of open bays.
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-rose-500">✕</span>
                No clear record of who arrives on time or what caused delays.
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/50 p-7 shadow-sm">
            <span className="ds-badge bg-emerald-100 text-emerald-700">With DockSync</span>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              Booked windows, verified arrivals &amp; trust
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="font-bold text-emerald-600">✓</span>
                Live, searchable bay calendars published directly by each warehouse.
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-emerald-600">✓</span>
                Every confirmation reserves the exact capacity—preventing overbooking automatically.
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-emerald-600">✓</span>
                Arrivals are logged as on time, late, or no-show alongside proof of delivery.
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-emerald-600">✓</span>
                Automatic reliability scores and two-way reviews keep everyone accountable.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE 5-STEP LIFECYCLE ("HOW IT WORKS") */}
      <section id="how-it-works" className="border-y border-slate-200 bg-white ds-grid-light py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From open bay to completed delivery in 5 steps
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Select any step below to see how warehouses and carriers stay in sync.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-5">
            {LIFECYCLE_STEPS.map((step, index) => {
              const selected = index === activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/80 shadow-md shadow-indigo-500/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white ${step.accent}`}
                  >
                    0{step.id}
                  </span>
                  <p className="mt-3 text-sm font-bold text-slate-900">{step.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{step.actor}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 text-white shadow-xl">
            <div className={`h-1.5 w-full bg-gradient-to-r ${currentStep.accent}`} />
            <div className="grid grid-cols-1 gap-6 p-7 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                    Step 0{currentStep.id} &bull; {currentStep.actor}
                  </span>
                  <span className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300">
                    {currentStep.tag}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white">{currentStep.title}</h3>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  {currentStep.summary}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  Built-in safeguard
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{currentStep.detail}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE ROLE GUIDE */}
      <section id="guide" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              How To Use DockSync
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Simple guides for every team
            </h2>
          </div>

          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {(
              [
                ['ADMIN', 'Platform Admin'],
                ['DOCK_MANAGER', 'Dock Manager'],
                ['CARRIER_REP', 'Carrier Rep'],
              ] as Array<[RoleTabKey, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveRole(key)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeRole === key
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="ds-card p-7 lg:col-span-7">
            <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${currentRole.badgeBg}`}>
              {currentRole.badgeLabel}
            </span>
            <h3 className="mt-4 text-2xl font-bold text-slate-900">{currentRole.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{currentRole.subtitle}</p>

            <ol className="mt-6 space-y-3">
              {currentRole.steps.map((text, idx) => (
                <li key={idx} className="flex gap-3.5 text-sm text-slate-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{text}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/register" className="ds-btn-primary">
                Register as {currentRole.title} →
              </Link>
              <Link to="/login" className="ds-btn-secondary">
                Sign In
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="ds-card flex-1 p-6">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                What&apos;s on your dashboard
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {currentRole.dashboardHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className={`mt-0.5 font-bold ${currentRole.color}`}>•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                Good to know
              </p>
              <p className="mt-2 text-sm leading-relaxed text-indigo-950/80">
                {currentRole.safeguard}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. QUICK-START CHECKLIST */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Getting Started
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Up and running in four easy steps
              </h2>
            </div>
            <Link to="/register" className="ds-btn-primary">
              Create Your Account →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_START_ITEMS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 transition hover:border-indigo-300 hover:bg-indigo-50/30"
              >
                <span className="text-xs font-bold text-indigo-600">Step {item.step}</span>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PLATFORM BENEFITS */}
      <section className="border-t border-slate-200 bg-slate-100/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Built for Modern Warehouses
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Everything you need to keep freight moving
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_BENEFITS.map((benefit) => (
              <div key={benefit.title} className="ds-card">
                <h3 className="text-sm font-bold text-slate-900">{benefit.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA & FOOTER */}
      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-sky-950/80 p-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-white">
                Ready to coordinate every bay?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Create an account or sign in to open your team&apos;s DockSync workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="ds-btn-primary px-6 py-3">
                Create Account
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-slate-600 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-400"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
            <div className="flex items-center gap-3">
              <DockSyncLogo size="sm" dark />
              <p>Warehouse Dock Slot Booking &amp; Appointment System</p>
            </div>
            <div className="flex gap-5">
              <a href="#how-it-works" className="hover:text-slate-300">
                How It Works
              </a>
              <a href="#guide" className="hover:text-slate-300">
                Role Guide
              </a>
              <Link to="/login" className="hover:text-slate-300">
                Sign In
              </Link>
              <Link to="/register" className="hover:text-slate-300">
                Register
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
