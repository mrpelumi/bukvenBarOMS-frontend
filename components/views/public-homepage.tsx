'use client'

import { useState } from 'react'

const periodData = {
  today: { revenue: '₦642,500', cost: '₦248,900', gross: '₦393,600', expenses: '₦54,000', net: '₦339,600', margin: '52.8% net margin', stock: '₦3,840,000' },
  week: { revenue: '₦4,180,000', cost: '₦1,590,000', gross: '₦2,590,000', expenses: '₦412,000', net: '₦2,178,000', margin: '52.1% net margin', stock: '₦3,840,000' },
  month: { revenue: '₦17,940,000', cost: '₦6,810,000', gross: '₦11,130,000', expenses: '₦1,840,000', net: '₦9,290,000', margin: '51.8% net margin', stock: '₦3,840,000' },
}

export function PublicHomepage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [period, setPeriod] = useState<keyof typeof periodData>('today')
  const [demoSubmitted, setDemoSubmitted] = useState(false)

  return (
    <div className="public-homepage">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mulish:wght@700;800&family=Instrument+Sans:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" />

  <div className="min-h-screen flex flex-col">

    
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <a href="#overview" className="flex items-center gap-3 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded">
          <div className="w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-display text-title-lg">
            B
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface leading-none">BUVEN</span>
            <span className="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider mt-0.5">Operations Suite</span>
          </div>
        </a>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6">
          <a href="#overview" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change">Overview</a>
          <a href="#dashboard" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change">Dashboard</a>
          <a href="#inventory" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change">Inventory</a>
          <a href="#shifts" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change">Shift Control</a>
          <a href="#book-demo" className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change">Book a Demo</a>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          
          <a href="/api/auth/login?redirect=%2Freports%2Fdashboard" target="_top" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">login</span>
            <span>Portal Login</span>
          </a>

          
          <a href="#book-demo" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">calendar_month</span>
            <span>Book a Demo</span>
          </a>
        </div>

        
        <button id="mobile-menu-toggle" type="button" aria-label="Toggle navigation menu" aria-controls="mobile-nav-drawer" className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-light-surface-container-low" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
        </button>
      </div>

      
      <div id="mobile-nav-drawer" className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-6 py-4 flex flex-col gap-4" hidden={!menuOpen}>
        <nav aria-label="Mobile sections" className="flex flex-col gap-3">
          <a href="#overview" className="mobile-nav-link font-label text-label-lg text-light-on-surface py-1" onClick={() => setMenuOpen(false)}>Overview</a>
          <a href="#dashboard" className="mobile-nav-link font-label text-label-lg text-light-on-surface py-1" onClick={() => setMenuOpen(false)}>Dashboard</a>
          <a href="#inventory" className="mobile-nav-link font-label text-label-lg text-light-on-surface py-1" onClick={() => setMenuOpen(false)}>Inventory</a>
          <a href="#shifts" className="mobile-nav-link font-label text-label-lg text-light-on-surface py-1" onClick={() => setMenuOpen(false)}>Shift Control</a>
          <a href="#book-demo" className="mobile-nav-link font-label text-label-lg text-light-on-surface py-1" onClick={() => setMenuOpen(false)}>Book a Demo</a>
        </nav>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-light-outline-variant">
          <a href="/api/auth/login?redirect=%2Freports%2Fdashboard" target="_top" className="mobile-nav-link inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg" onClick={() => setMenuOpen(false)}>
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">login</span>
            <span>Portal Login</span>
          </a>
          <a href="#book-demo" className="mobile-nav-link inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg" onClick={() => setMenuOpen(false)}>
            <span>Book a Demo</span>
          </a>
        </div>
      </div>
    </header>

    <main className="flex-1">

      
      <section id="overview" className="py-12 lg:py-20 bg-light-surface">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col items-start gap-6">
            
            <span role="status" className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
              <span className="w-2 h-2 rounded-full bg-light-primary" aria-hidden="true"></span>
              <span>Built for Bars, Lounges &amp; Nightlife</span>
            </span>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Command every bar shift with complete financial clarity.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              BUVEN unifies sales batches, bottle-level stock, supplier purchase orders, and shift-end cash reconciliation in one calm operations dashboard.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href="#book-demo" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">calendar_month</span>
                <span>Book a Demo</span>
              </a>

              <a href="#dashboard" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                <span>Explore Live Metrics</span>
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">arrow_downward</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-body-sm text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check_circle</span>
                <span>20-min live walkthrough</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check_circle</span>
                <span>Multi-bar &amp; cellar tracking</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check_circle</span>
                <span>Tailored to your venue</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-md">
              <img src="https://lh3.googleusercontent.com/aida/ALJJyrAjHJYgw-Y4mTs3MpKEAVnWpKld2Iel8jo6zWjvhHSb4Lwn-tA0wP4HuQulPFlbi9vW7_c-WGggp7c6O-Wg9mbsmAFNMkWYZixhL1BJjnFkJzbjkhWqI2RaubTtJ6WujvXs0Y-MP_JN2SEyOLgdEs78bUzfGAqGF2oourTrFu9lXKUi2U1FVHtv7PS-PqZH8dhZDHAT5-8yyS5w4UUQGXANiMoD_ucE9uW16eBpd7LnVj-GTHBol3ePtQ" alt="Upscale modern cocktail lounge and bar interior with backlit bottle shelving" className="w-full h-[340px] lg:h-[420px] object-cover block" />
            </div>

            
            <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 sm:right-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-md grid grid-cols-3 gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">Shift Revenue</span>
                <span className="font-mono text-title-lg text-light-on-surface tabular-nums font-bold">₦1,482,000</span>
              </div>
              <div className="flex flex-col gap-0.5 border-l border-light-outline-variant pl-4">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">Stock On Hand</span>
                <span className="font-mono text-title-lg text-light-on-surface tabular-nums font-bold">₦4,320,800</span>
              </div>
              <div className="flex flex-col gap-0.5 border-l border-light-outline-variant pl-4">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">Net Margin</span>
                <span className="font-mono text-title-lg text-on-success-container tabular-nums font-bold">34.8%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section id="dashboard" className="py-16 lg:py-24 bg-light-surface-container-low border-y border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 flex flex-col gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-2xl">
              <span className="font-label text-label-md uppercase tracking-wider text-light-primary">Live Operations Suite</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                The immediate view of money, stock, and exceptions across your bar.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Every metric bar owners check at closing time sits in one structured workspace—revenue, cost of goods sold, approved expenses, net profit, and critical stock alerts.
              </p>
            </div>

            
            <div className="inline-flex items-center p-1 rounded bg-light-surface-container-lowest border border-light-outline-variant self-start" role="tablist" aria-label="Sample reporting period">
              <button type="button" role="tab" data-period="today" className={`period-tab px-4 py-1.5 rounded font-label text-label-md transition-colors ${period === "today" ? "bg-light-primary-container text-light-on-primary-container" : "text-light-on-surface-variant hover:text-light-on-surface"}`} aria-selected={period === "today"} onClick={() => setPeriod("today")}>Today</button>
              <button type="button" role="tab" data-period="week" className={`period-tab px-4 py-1.5 rounded font-label text-label-md transition-colors ${period === "week" ? "bg-light-primary-container text-light-on-primary-container" : "text-light-on-surface-variant hover:text-light-on-surface"}`} aria-selected={period === "week"} onClick={() => setPeriod("week")}>This Week</button>
              <button type="button" role="tab" data-period="month" className={`period-tab px-4 py-1.5 rounded font-label text-label-md transition-colors ${period === "month" ? "bg-light-primary-container text-light-on-primary-container" : "text-light-on-surface-variant hover:text-light-on-surface"}`} aria-selected={period === "month"} onClick={() => setPeriod("month")}>This Month</button>
            </div>
          </div>

          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">Revenue</span>
              <span id="kpi-revenue" className="font-mono text-title-md md:text-headline-sm text-light-on-surface tabular-nums font-bold">{periodData[period].revenue}</span>
              <span className="font-body text-body-sm text-on-success-container">Sales income</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">Sales Cost</span>
              <span id="kpi-cost" className="font-mono text-title-md md:text-headline-sm text-light-on-surface tabular-nums font-bold">{periodData[period].cost}</span>
              <span className="font-body text-body-sm text-light-error">Cost of goods sold</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">Gross Profit</span>
              <span id="kpi-gross" className="font-mono text-title-md md:text-headline-sm text-light-on-surface tabular-nums font-bold">{periodData[period].gross}</span>
              <span className="font-body text-body-sm text-on-success-container">Revenue less cost</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">Expenses</span>
              <span id="kpi-expenses" className="font-mono text-title-md md:text-headline-sm text-light-on-surface tabular-nums font-bold">{periodData[period].expenses}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Approved costs</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">Net Profit</span>
              <span id="kpi-net" className="font-mono text-title-md md:text-headline-sm text-light-on-surface tabular-nums font-bold">{periodData[period].net}</span>
              <span id="kpi-margin" className="font-body text-body-sm text-on-success-container tabular-nums">{periodData[period].margin}</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">Stock Value</span>
              <span id="kpi-stock" className="font-mono text-title-md md:text-headline-sm text-light-on-surface tabular-nums font-bold">{periodData[period].stock}</span>
              <span className="font-body text-body-sm text-on-success-container">Inventory on hand</span>
            </div>
          </div>
        </div>
      </section>

      
      <section id="inventory" className="py-16 lg:py-24 bg-light-surface">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
              <img src="https://lh3.googleusercontent.com/aida/ALJJyrCIRajjVtS4ZpW4ztdYWFn2Nyumnd0qklT81sgK7_xu8T43wSZttYMxRs0Aop6PDNvqZslRVOoN_8g8Y-4ADTSbpDSH72j-phXgLEfMcd2aHKLdX1CDoYU19N8MCHnKV_5WNd_elAy-_dmQgQ8oGPBfhjMRPD7CtUJrlKTDnBEN0WJ1GcP57CV7GHZUdlIAfWa0pRL0ax2KCq0pGtaNgz1nLgvbH6ONixaNclDDHHskMIiLAVPmcKtOncQKl7lMGH0c9w" alt="Neatly organized premium spirit bottles and glassware on illuminated bar shelving" className="w-full h-[320px] lg:h-[400px] object-cover block" />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase tracking-wider text-light-primary">Inventory &amp; Procurement</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Stop running out of top-shelf bottles on Friday night.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Organize products by category, monitor real-time stock value across bars and storage, and turn low-par alerts into supplier purchase orders in seconds.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">warning</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Critical stock alerts</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Flag depleted SKUs in the Action Required feed before service begins.</p>
                </div>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">inventory_2</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Streamlined purchase orders</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Issue vendor POs, verify incoming deliveries, and update unit cost automatically.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section id="shifts" className="py-16 lg:py-24 bg-light-surface-container-low border-y border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6 order-2 lg:order-1">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase tracking-wider text-light-primary">Shift &amp; Margin Control</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Close every shift in minutes with zero spreadsheet guesswork.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Record sales batches, approve shift expenses on the floor, and reconcile net profit before managers lock the register.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">point_of_sale</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Sales batch &amp; expense logging</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Capture cash, card, and transfer batches alongside approved operational payouts.</p>
                </div>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">task_alt</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Auditable Close Shift workflow</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Lock daily numbers with role-based sign-off and instant owner reports.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
              <img src="https://lh3.googleusercontent.com/aida/ALJJyrA5ItZ7C7Ojnrq1Xxh0asj_r0fBiglNu0iMiyZuT1jEjeEV58tw8_jgqoPeUVjPoeRKMkppmchFSs9i5g2J6C9cingiwMB_fJAbsVlA2GrjixVdkJTjzx44CkA39vx607Z58xsBFO_8lc-T7MFdoHctqOvmxF0LvSOjrmKTZtNy4qyd9x-C4a3ZLeHSsFtS268ZBhUQdD6jl7Om6YC7ZITB4itSUvleaMgsQo9xqhKAPP1lysiDDnPblYOViqHI1Q" alt="Bar manager reviewing shift operations and stock levels on a tablet behind a cocktail bar" className="w-full h-[320px] lg:h-[400px] object-cover block" />
            </div>
          </div>
        </div>
      </section>

      
      <section className="py-16 lg:py-20 bg-light-surface">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 flex flex-col gap-8">
          <div className="relative rounded-xl overflow-hidden border border-light-outline-variant min-h-[340px] flex items-end">
            <img src="https://lh3.googleusercontent.com/aida/ALJJyrCAlZM8uOlYC5xni9kp-1wT49XB9HdLJHI-5PGn57J95vnT_y5MP-YEMU1PnZfNd65Jy53GrJZ_2UPAfxdhcOWeKQXQHXimzYo85gGFVPV3SGTFkqPYUgvbSSDzB2zI6E64bkGRRvhn2ktSQd7iPOgZkyTZygS3Ebo9anG1v9dp12ROwjgMwuUKeOc0QS-D_TWpjW2sjhdJjN847nnypwG47XV3X1DeNUSGqDvp-1NyLizY3FSvXJ2Sciz0LRhImXY" alt="Guests enjoying evening cocktail service inside a modern architectural lounge" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-dark-surface/75" aria-hidden="true"></div>
            <div className="relative z-10 p-8 lg:p-12 max-w-2xl flex flex-col gap-4">
              <span className="font-label text-label-md uppercase tracking-wider text-dark-primary">Built for High-Volume Hospitality</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                Designed around how real lounges, rooftop bars, and clubs operate after dark.
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                Whether you run a single neighborhood cocktail bar or a multi-floor lounge group, BUVEN keeps owners informed without interrupting floor service.
              </p>
            </div>
          </div>

          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-1">
              <span className="font-display text-display-md-mobile lg:text-display-md text-light-primary tabular-nums">99.4%</span>
              <span className="font-title text-title-md text-light-on-surface">Stock count accuracy</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Across main bar, VIP lounge, and cellar storage</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-1">
              <span className="font-display text-display-md-mobile lg:text-display-md text-light-primary tabular-nums">18 min</span>
              <span className="font-title text-title-md text-light-on-surface">Faster shift close</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Automated batch totals and expense reconciliation</span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-1">
              <span className="font-display text-display-md-mobile lg:text-display-md text-light-primary tabular-nums">24/7</span>
              <span className="font-title text-title-md text-light-on-surface">Live margin visibility</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Instant owner access from any browser or phone</span>
            </div>
          </div>
        </div>
      </section>

      
      <section id="book-demo" className="py-16 lg:py-24 bg-light-surface-container-low border-t border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase tracking-wider text-light-primary">Live Walkthrough</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Book a personalized BUVEN demo for your bar or lounge.
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                See how real venues track sales batches, bottle-level stock, supplier purchase orders, and shift-end profit in a 20-minute walkthrough tailored to your setup.
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-2">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">videocam</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Live 1-on-1 product tour</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Walk through shift reconciliation, low-stock alerts, and P&amp;L reporting with a hospitality specialist.</p>
                </div>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">storefront</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Configured for your bar count</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Whether you run one cocktail bar or a multi-floor VIP lounge, we map out your exact rollout plan.</p>
                </div>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">schedule</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface">Same-day calendar confirmation</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Pick a morning or afternoon slot that works before evening service begins.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 lg:p-8 shadow-md flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-headline-md text-light-on-surface">Schedule your demo</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">Tell us about your venue and we will send a calendar invite.</p>
              </div>

              <form id="demo-section-form" className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); setDemoSubmitted(true) }} hidden={demoSubmitted}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="demo-owner-name" className="font-label text-label-md text-light-on-surface">Your Name</label>
                    <input id="demo-owner-name" type="text" required placeholder="e.g., Pelumi Oguntola" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="demo-venue-name" className="font-label text-label-md text-light-on-surface">Bar or Lounge Name</label>
                    <input id="demo-venue-name" type="text" required placeholder="e.g., Velvet Room Lounge" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="demo-email" className="font-label text-label-md text-light-on-surface">Work Email</label>
                  <input id="demo-email" type="email" required placeholder="owner@yourlounge.com" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="demo-bars" className="font-label text-label-md text-light-on-surface">Number of Bars / Venues</label>
                    <select id="demo-bars" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                      <option value="1">1 bar / lounge</option>
                      <option value="2-3">2–3 bars or floors</option>
                      <option value="4+">4+ venues (Group)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="demo-slot" className="font-label text-label-md text-light-on-surface">Preferred Time</label>
                    <select id="demo-slot" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
                      <option value="morning">Morning (10:00 AM – 12:00 PM)</option>
                      <option value="afternoon">Afternoon (1:00 PM – 4:00 PM)</option>
                      <option value="pre-service">Pre-Service (4:00 PM – 6:00 PM)</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="mt-2 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">calendar_month</span>
                  <span>Book a Demo</span>
                </button>
              </form>

              <div id="demo-section-success" className="bg-success-container text-on-success-container rounded-md p-4 flex items-start gap-3" hidden={!demoSubmitted}>
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">check_circle</span>
                <div className="flex flex-col gap-1">
                  <span className="font-title text-title-md">Demo request confirmed</span>
                  <p className="font-body text-body-sm">We have sent calendar options to your email for your BUVEN walkthrough.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>

    
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant py-10">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-display text-title-md">
            B
          </div>
          <span className="font-headline text-title-md text-light-on-surface">BUVEN Operations Suite</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <a href="#overview" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Overview</a>
          <a href="#dashboard" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Dashboard</a>
          <a href="#inventory" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Inventory</a>
          <a href="#shifts" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Shift Control</a>
          <a href="#book-demo" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary">Book a Demo</a>
        </nav>

        <p className="font-body text-body-sm text-light-on-surface-variant">
          © 2026 BUVEN Operations Suite.
        </p>
      </div>
    </footer>

  </div>

  
  

  



    </div>
  )
}
