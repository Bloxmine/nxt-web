import { describe, expect, it } from 'vitest';
import { ControlEngine } from './engine';
import { createProfile, type Profile } from './profile';

/**
 * The engine driving a model motor with the delays of a real brick: positions are read
 * `latency` ms late and commands arrive `latency` ms after they are sent, every `tick`
 * ms. The motor speeds up and slows down over ~40 ms, like an NXT motor.
 */
function drive(
  profile: Profile,
  opts: { tick: number; latency: number; ms: number; held: (t: number) => string[] },
) {
  const e = new ControlEngine(profile);
  const MAX_SPEED = 850; // degrees per second at full power
  let pos = 0;
  let speed = 0;
  let power = 0;
  let brake = true;
  const past: number[] = [];
  const queue: { at: number; power: number; brake: boolean }[] = [];
  const trace: { t: number; pos: number; power: number }[] = [];
  for (let t = 0; t < opts.ms; t++) {
    while (queue.length && queue[0]!.at <= t) ({ power, brake } = queue.shift()!);
    const want = (power / 100) * MAX_SPEED;
    if (power === 0 && brake) speed *= 0.7;
    else speed += (want - speed) * (1 / 40);
    pos += speed / 1000;
    past.push(pos);
    if (t % opts.tick === 0) {
      const seen = past[Math.max(0, t - opts.latency)]!;
      const out = e.tick(new Map(opts.held(t).map((k) => [k, 1])), [seen, 0, 0], t);
      const cmd = out.ports[0];
      queue.push({ at: t + opts.latency, power: cmd.power, brake: cmd.brake });
      // A pulse: the stop is sent `pulseMs` later and arrives with the same delay.
      if (cmd.pulseMs !== undefined)
        queue.push({ at: t + opts.latency + cmd.pulseMs, power: 0, brake: cmd.brake });
      queue.sort((a, b) => a.at - b.at);
      trace.push({ t, pos, power: out.ports[0].power });
    }
  }
  return trace;
}

/** Times the commanded power changes sign (left ↔ right) at or after `from` ms. */
const reversals = (trace: { t: number; power: number }[], from: number) => {
  let last = 0;
  let n = 0;
  for (const { t, power } of trace) {
    if (t < from || power === 0) continue;
    if (last !== 0 && Math.sign(power) !== Math.sign(last)) n++;
    last = power;
  }
  return n;
};

describe('steering with the delays of a real brick', () => {
  for (const [tick, latency] of [
    [20, 5],
    [50, 25],
    [80, 40],
    [120, 60],
    [200, 100],
  ] as const) {
    it(`settles at the centre and stays still (step ${tick} ms, delay ${latency} ms)`, () => {
      const car = createProfile('car');
      // Steer right for a second, then let go: it should return to the centre and stop.
      const trace = drive(car, {
        tick,
        latency,
        ms: 4000,
        held: (t) => (t < 1000 ? ['ArrowRight'] : []),
      });
      const after = trace.filter((s) => s.t >= 2500);
      expect(after.every((s) => s.power === 0)).toBe(true); // nothing moves any more
      expect(Math.abs(after.at(-1)!.pos)).toBeLessThan(8); // close to the centre
      expect(reversals(trace, 1000)).toBeLessThanOrEqual(1);
    });

    it(`holds full lock without hunting (step ${tick} ms, delay ${latency} ms)`, () => {
      const car = createProfile('car');
      const trace = drive(car, { tick, latency, ms: 3000, held: () => ['ArrowLeft'] });
      const late = trace.filter((s) => s.t >= 1500);
      expect(late.every((s) => s.power === 0)).toBe(true);
      // Never past the steering range (60°) by more than a few degrees.
      expect(Math.min(...trace.map((s) => s.pos))).toBeGreaterThan(-60 - 5);
      expect(reversals(trace, 0)).toBeLessThanOrEqual(1);
    });
  }

  it('stays still when nothing is pressed', () => {
    const trace = drive(createProfile('car'), { tick: 50, latency: 25, ms: 2000, held: () => [] });
    expect(trace.every((s) => s.power === 0)).toBe(true);
  });
});
