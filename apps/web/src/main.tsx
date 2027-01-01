/**
 * @file   apps/web/src/main.tsx
 * @brief  The client's entry: the stylesheets in order, then the app into #root.
 *
 * Responsibility: one `CrashBoundary` (the kit's crash screen, K299) above the whole app, so a render that throws
 *                 shows its message and a reload instead of a blank page; the kit's CSS first (fonts, tokens, motion, fit floors with the cases' own,
 *                 shell, frames, bar, then the header, dock, call slot), then the client's own (CLAUDE.md "The
 *                 kit").
 * Depends on:     react-dom, @seasonal/kit/react, @seasonal/kit CSS entries,
 *                 ./shell/*.css, ./stage/*.css, ./board/board.css, ./screens/*.css, ./App.js
 */
import '@seasonal/kit/fonts.css';
import '@seasonal/kit/tokens.css';
import '@seasonal/kit/motion.css';
import '@seasonal/kit/fit.css';
// The kit's buttons, panels and fields (K95), after the tokens, the shell and the text floors.
import '@seasonal/kit/components.css';
import '@seasonal/kit/shell.css';
import '@seasonal/kit/frames.css';
import '@seasonal/kit/bar.css';
// After bar.css: the header hides its "Menu" button while unfolded, which the bar's button style
// (same specificity) would otherwise show.
import '@seasonal/kit/header.css';
import '@seasonal/kit/steps.css';
import '@seasonal/kit/scroll-box.css';
import '@seasonal/kit/dock.css';
import '@seasonal/kit/call.css';
// The season figures of the owner's badge (./stage/OwnerBadge.tsx, D125).
import '@seasonal/kit/seasons.css';
import './shell/fonts.css';
import './shell/shell.css';
import './stage/artifact.css';
import './stage/stage.css';
import './stage/openCase.css';
import './stage/studio.css';
import './stage/stageSet.css';
import './stage/studioSet.css';
import './stage/front.css';
import './stage/case.css';
import './stage/caseModels.css';
import './stage/palette.css';
import './stage/caseOpening.css';
import './stage/glide.css';
import './stage/stageParts.css';
import './stage/ownerBadge.css';
import './stage/plaques.css';
import './stage/moments.css';
import './board/board.css';
import './screens/screens.css';
import './screens/detailPages.css';
import './screens/imagePicker.css';
import './screens/result.css';
import './screens/winnerPlaques.css';
import './lib/playerFigure.css';
import './lib/playerName.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CrashBoundary } from '@seasonal/kit/react';

import { App } from './App.js';

const root = document.getElementById('root');
if (root === null) throw new Error('#root is missing from index.html');
createRoot(root).render(
  <StrictMode>
    <CrashBoundary>
      <App />
    </CrashBoundary>
  </StrictMode>,
);
