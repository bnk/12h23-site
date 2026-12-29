'use client';

import { useState } from 'react';
import { AXES, type AxisId } from '../lib/axes';
import { Schematic } from './schematics';

export function ExperimentPanel() {
  const [selected, setSelected] = useState<AxisId>('harness');
  const axis = AXES.find((a) => a.id === selected)!;
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex justify-between border-b border-line px-6 py-4 text-[15px]">
        <span className="font-medium">Experiments</span>
        <span className="text-muted">{AXES.length} private</span>
      </div>
      <div className="flex flex-col lg:flex-row">
        <div className="flex flex-col gap-1 border-line p-3 max-lg:border-b lg:w-[380px] lg:border-r">
          {AXES.map((a) => (
            <button key={a.id} type="button" aria-pressed={a.id === selected} onClick={() => setSelected(a.id)}
              className="group flex items-start gap-3.5 rounded-[10px] p-5 text-left transition-colors duration-150 aria-pressed:bg-[#1b1d21] motion-reduce:transition-none">
              <span aria-hidden="true" className="mt-[9px] size-[9px] flex-none rounded-full bg-[#4a4e56] group-aria-pressed:bg-accent" />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-[19px] font-medium">{a.name}</span>
                <span className="text-muted">{a.line}</span>
              </span>
              <span className="text-sm text-muted">Private</span>
            </button>
          ))}
        </div>
        <div className="flex min-h-[400px] min-w-0 flex-1 flex-col gap-8 p-6 md:p-10">
          <div className="flex flex-col gap-3">
            <h2 className="text-[26px] leading-tight font-medium tracking-[-0.025em] md:text-[34px]">{axis.question}</h2>
            <p className="text-[17px] text-muted">{axis.tests}</p>
          </div>
          <div className="mt-auto rounded-xl border border-dashed border-field p-4 md:p-6">
            <Schematic axis={selected} />
          </div>
        </div>
      </div>
    </div>
  );
}
