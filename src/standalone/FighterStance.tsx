import { useEffect, useRef } from 'react';
import { getCharacterSpriteSheet, getCombatSpriteAsset, type CharacterSpriteAsset } from '../lib/character-sprites';
import { getSpriteAnimationSet, SPRITE_ATLAS_COLUMN_COUNT, type SpriteAnimationFrame } from '../lib/sprite-animation-registry';

function frameStyle(sprite: CharacterSpriteAsset, frame: SpriteAnimationFrame) {
  return {
    backgroundImage: `url("${getCharacterSpriteSheet(sprite, frame.bank ?? 'base')}")`,
    backgroundPosition: `${100 * frame.column / (SPRITE_ATLAS_COLUMN_COUNT - 1)}% ${100 * sprite.row / 3}%`,
  };
}

/** Display the same idle clip, atlas row and frame timings used in the ring. */
export function FighterStance({ id, reducedMotion }: { id: string; reducedMotion: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const sprite = getCombatSpriteAsset(id);
  const clip = getSpriteAnimationSet(sprite?.animationSetId).clips.idle;

  useEffect(() => {
    const element = ref.current;
    if (!element?.animate || !sprite || reducedMotion || clip.frames.length < 2) return;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const duration = clip.frames.reduce((total, frame) => total + frame.durationMs, 0);
    let elapsed = 0;
    const frames = clip.frames.map(frame => {
      const offset = elapsed / duration;
      elapsed += frame.durationMs;
      return { ...frameStyle(sprite, frame), offset, easing: 'steps(1, end)' };
    });
    // Hold the last drawing through its entire exposure.
    frames.push({ ...frames[frames.length - 1], offset: 1 });
    let playback: Animation | undefined;
    const updateMotion = () => {
      playback?.cancel();
      if (!preference?.matches) playback = element.animate(frames, { duration, iterations: Infinity });
    };
    updateMotion();
    preference?.addEventListener('change', updateMotion);
    return () => {
      playback?.cancel();
      preference?.removeEventListener('change', updateMotion);
    };
  }, [sprite, clip, reducedMotion]);

  return sprite ? <span ref={ref} aria-hidden="true" className="iv-selected-portrait iv-stance-preview"
    style={frameStyle(sprite, clip.frames[0])} /> : null;
}
