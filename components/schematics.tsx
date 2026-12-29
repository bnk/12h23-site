import type { AxisId } from '../lib/axes';

const LOOP = ['Plan', 'Act in sandbox', 'Verify'];
const CONTEXT: [string, boolean][] = [['Task brief', true], ['Relevant skill', true], ['Older memory', false], ['Unused connector', false]];
const CHECKS = ['Quality', 'Regressions', 'Cost per task'];

export function Schematic({ axis }: { axis: AxisId }) {
  if (axis === 'harness') {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          {LOOP.map((step) => (
            <div key={step} className={`flex-[1_1_100px] rounded-lg border p-[18px] ${step === 'Verify' ? 'border-accent text-accent' : 'border-line'}`}>{step}</div>
          ))}
        </div>
        <p className="text-sm text-muted">Failed checks go back to Plan.</p>
      </div>
    );
  }
  if (axis === 'context') {
    return (
      <ul className="divide-y divide-line">
        {CONTEXT.map(([item, used]) => (
          <li key={item} className={`flex justify-between gap-4 py-3.5 ${used ? '' : 'text-muted'}`}>
            <span>{item}</span>
            <span className={used ? 'text-accent' : ''}>{used ? 'In context' : 'Left out'}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <table className="w-full table-fixed text-left text-sm md:text-base">
      <thead>
        <tr className="border-b border-line text-muted">
          <th className="pb-3.5 font-normal">Check</th>
          <th className="pb-3.5 font-normal">Current</th>
          <th className="pb-3.5 font-normal text-accent">Candidate</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {CHECKS.map((check) => (
          <tr key={check}><td className="py-3.5">{check}</td><td>Private</td><td>Private</td></tr>
        ))}
      </tbody>
    </table>
  );
}
