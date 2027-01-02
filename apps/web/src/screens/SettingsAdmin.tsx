/**
 * @file   apps/web/src/screens/SettingsAdmin.tsx
 * @brief  The settings in the admin area: every value of the catalogue, with its description,
 *         its limits and its warning (CONCEPT §9, DECISIONS D25).
 *
 * Responsibility: show the catalogue (@sc/contracts `SETTINGS_CATALOGUE`) as a form over the
 *                 current values, check the draft with the catalogue's own schema before sending,
 *                 and save it for new shows; shows that exist keep what they were created with.
 *                 The server checks the values and the admin's right again. A failed read shows
 *                 its sentence instead of an empty place (`useApi`, D210).
 * Depends on:     react, @sc/contracts, ../lib/*, ./fields.js, ./ImagePicker.js,
 *                 ./SettingsParts.js
 */
import { SettingsSchema, type Settings } from '@sc/contracts';
import { useState } from 'react';

import { post } from '../lib/base.js';
import { useAction, ActionMessage, LoadState } from '@seasonal/kit/react';
import { useApi } from '../lib/useApi.js';
import { TextField } from './fields.js';
import { ImagePicker } from './ImagePicker.js';
import { Artifacts, entry, Num, Setting } from './SettingsParts.js';

interface PartProps {
  readonly draft: Settings;
  readonly change: (c: Partial<Settings>) => void;
}

// The name of every further prize and of the empty case.
function Names({ draft, change, setBlank }: PartProps & { setBlank: (s: Settings) => void }) {
  return (
    <>
      <Setting name="relicName">
        <TextField
          label={entry('relicName').label}
          tip="{n} becomes the prize number"
          maxLength={40}
          required
          value={draft.relicName}
          onChange={(relicName) => {
            change({ relicName });
          }}
        />
      </Setting>
      <Setting name="blankName">
        <TextField
          label={entry('blankName').label}
          tip="The artifact of an empty case"
          maxLength={40}
          required
          value={draft.blankName}
          onChange={(blankName) => {
            change({ blankName });
          }}
        />
        <ImagePicker
          name="blank-image"
          label="Image of the empty case"
          prizeSlot={null}
          season="none"
          value={draft.blankImage}
          onChange={(blankImage) => {
            // No key at all means the default (the leaf).
            const { blankImage: _old, ...rest } = draft;
            setBlank(blankImage === undefined ? rest : { ...rest, blankImage });
          }}
        />
      </Setting>
    </>
  );
}

// The numbers of a new show and of its motion, in the order the form shows them: each is a field
// of the catalogue's entry of the same name.
const SHOW_NUMBERS = ['defaultCases', 'defaultWinners'] as const;
const MOTION_NUMBERS = ['travelMs', 'openMs', 'autoSeconds', 'volume'] as const;

// The show's motion, the host's pause and confetti.
function Motion({ draft, change }: PartProps) {
  const motion = (c: Partial<Settings['presentation']>) => {
    change({ presentation: { ...draft.presentation, ...c } });
  };
  return (
    <>
      {MOTION_NUMBERS.map((key) => (
        <Num
          key={key}
          name={`presentation.${key}`}
          value={draft.presentation[key]}
          onChange={(value) => {
            motion({ [key]: value });
          }}
        />
      ))}
      <Setting name="presentation.confetti">
        <label className="setting-check">
          <input
            type="checkbox"
            checked={draft.presentation.confetti}
            title="Confetti on the main prize"
            onChange={(e) => {
              motion({ confetti: e.target.checked });
            }}
          />
          {entry('presentation.confetti').label}
        </label>
      </Setting>
    </>
  );
}

function Fields({ draft, change, replace }: PartProps & { replace: (s: Settings) => void }) {
  return (
    <>
      {SHOW_NUMBERS.map((key) => (
        <Num
          key={key}
          name={key}
          value={draft[key]}
          onChange={(value) => {
            change({ [key]: value });
          }}
        />
      ))}
      <Artifacts
        list={draft.prizeArtifacts}
        onChange={(prizeArtifacts) => {
          change({ prizeArtifacts });
        }}
      />
      <Names draft={draft} change={change} setBlank={replace} />
      <Motion draft={draft} change={change} />
    </>
  );
}

export function SettingsAdmin() {
  const {
    data: draft,
    setData: setDraft,
    error: loadError,
    reload,
  } = useApi<Settings>('/settings');
  const [saved, setSaved] = useState(false);
  const action = useAction();
  if (loadError !== null) {
    return (
      <LoadState status="failed" onRetry={reload}>
        {loadError}
      </LoadState>
    );
  }
  if (draft === null) return <LoadState status="loading" />;
  const checked = SettingsSchema.safeParse(draft);
  const problem = checked.success ? null : (checked.error.issues[0]?.message ?? 'not valid');
  return (
    <form
      className="sk-panel sk-panel--bare settings-admin"
      aria-label="Settings"
      onSubmit={(event) => {
        event.preventDefault();
        void action.run(async () => {
          setDraft(await post<Settings>('/admin/settings', draft));
          setSaved(true);
        });
      }}
    >
      <h2>Settings</h2>
      <p>Changes apply to new shows; a show keeps the values it was created with.</p>
      <Fields
        draft={draft}
        change={(c) => {
          setSaved(false);
          setDraft({ ...draft, ...c });
        }}
        replace={(next) => {
          setSaved(false);
          setDraft(next);
        }}
      />
      <button
        type="submit"
        className="sk-btn sk-btn--primary"
        disabled={action.busy || problem !== null}
        title="Save the settings for new shows"
      >
        Save settings
      </button>
      {problem !== null && <ActionMessage tone="error">{problem}</ActionMessage>}
      {saved && <ActionMessage tone="done">Saved. New shows use these values.</ActionMessage>}
      {action.error !== null && <ActionMessage tone="error">{action.error}</ActionMessage>}
    </form>
  );
}
