/**
 * @file   apps/web/src/testing/StageUnderTest.tsx
 * @brief  The stage as the app draws it: with the reveal signal over its show (../stage/reveal.ts).
 * Depends on:     ../stage/reveal.js, ../stage/Stage.js
 */
import { useReveal } from '../stage/reveal.js';
import { Stage } from '../stage/Stage.js';
import type { StageProps } from '../stage/stageProps.js';

export function StageUnderTest(props: Omit<StageProps, 'reveal'>) {
  const reveal = useReveal(props.show);
  return <Stage {...props} reveal={reveal} />;
}
