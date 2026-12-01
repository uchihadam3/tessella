/**
 * Recorded music: one track a place (CC0 tracks from OpenGameArt — see docs/MUSIC.md), loaded from
 * the site (music/<cue>.mp3) only when the place is reached, looped, crossfaded into the music bus
 * (so the music volume and the ducking apply). Where a track cannot be had (the single offline file,
 * no network), the caller falls back to the generated music.
 */
import type { Core } from './core';
import type { Cue } from './music';

/** which cue plays which file */
export const TRACK_FOR: Partial<Record<Cue, string>> = {
  menu: 'hub', hub: 'hub', prologue: 'prologue', kinship: 'kinship', measure: 'measure', mold: 'mold',
  contour: 'contour', mosaic: 'mosaic', beacon: 'beacon', weave: 'weave', twins: 'twins', echo: 'echo',
  citadel: 'citadel', spire: 'spire', ending: 'ending', secretEnding: 'secret',
};

export class Tracks {
  private cur: { name: string; src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private want = '';

  constructor(private readonly core: Core) {}

  private load(name: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(name);
    if (!p) {
      p = fetch(`music/${name}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((ab) => this.core.ctx.decodeAudioData(ab))
        .catch(() => null);
      this.buffers.set(name, p);
    }
    return p;
  }

  /** start the track of this cue (crossfading); resolves false when it cannot be had */
  async play(cue: Cue, fade: number): Promise<boolean> {
    const name = TRACK_FOR[cue];
    if (!name) return false;
    this.want = name;
    if (this.cur?.name === name) return true;
    const buf = await this.load(name);
    // (another place may have been reached meanwhile)
    if (this.want !== name) return !!buf;
    if (!buf) return false;
    const ctx = this.core.ctx;
    const t = ctx.currentTime;
    this.stop(fade);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(1, t + Math.max(0.3, fade));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain).connect(this.core.musicDry);
    src.start(t + 0.05);
    this.cur = { name, src, gain };
    return true;
  }

  /** fade the current track out */
  stop(fade: number): void {
    const c = this.cur;
    if (!c) return;
    this.cur = null;
    const t = this.core.ctx.currentTime;
    c.gain.gain.cancelScheduledValues(t);
    c.gain.gain.setValueAtTime(Math.max(0.0001, c.gain.gain.value), t);
    c.gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.3, fade));
    c.src.stop(t + Math.max(0.3, fade) + 0.1);
  }

  /** forget what is not wanted any more (keeps memory down: a decoded track is large) */
  forgetOthers(): void {
    for (const k of [...this.buffers.keys()]) if (k !== this.want && k !== this.cur?.name) this.buffers.delete(k);
  }
}
