import { AccessForm } from '../components/access-form';
import { ExperimentPanel } from '../components/experiment-panel';

export default function Page() {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      <header className="flex items-center justify-between py-6">
        <div className="text-xl font-semibold tracking-tight">12h23</div>
        <a href="#access" className="rounded-lg border border-line px-[18px] py-3 hover:text-accent">Request access</a>
      </header>
      <main>
        <section className="flex flex-col gap-16 py-20 md:gap-24 md:pt-32 md:pb-40">
          <div>
            <h1 className="text-[clamp(56px,12vw,168px)] leading-[0.95] font-semibold tracking-[-0.06em]">A private<br />AI studio.</h1>
            <p className="mt-10 text-[22px] text-muted md:text-[26px]">Experiments in what works next.</p>
          </div>
          <ExperimentPanel />
        </section>
        <section className="border-t border-line/70 py-24 md:py-36">
          <p className="text-[clamp(36px,6vw,72px)] leading-[1.1] font-medium tracking-[-0.04em]">
            Build small.<br />Measure honestly.<br /><span className="text-accent">Keep what survives.</span>
          </p>
        </section>
        <section id="access" className="flex flex-wrap justify-between gap-12 border-t border-line/70 py-24 md:pt-30 md:pb-36">
          <h2 className="text-[44px] font-semibold tracking-[-0.03em]">Request access</h2>
          <AccessForm />
        </section>
      </main>
      <footer className="flex justify-between gap-4 border-t border-line/70 pt-8 pb-12 text-[15px] text-muted">
        <span>12h23</span>
        <a href="mailto:hello@12h23.com" className="hover:text-accent">hello@12h23.com</a>
      </footer>
    </div>
  );
}
