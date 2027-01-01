/**
 * @file   apps/web/src/lib/recordedApi.ts
 * @brief  The client's `fetch`: a development page remembers what its screens read, and the screen bench serves those
 *         answers back instead of asking the server (kit K308, K319).
 *
 * Responsibility: `recordedFetch` is the `fetch` of the client in ./base.ts. On a live production page it is the browser's
 *                 `fetch`. On a development page it also keeps each answer to a GET (the path under the API prefix and
 *                 its JSON) before the client sees it, so that a screen which reads the server (the chronicle, the lists
 *                 of the admin page) can hand what it read to `useRecordedScreen` (`answersOf`). In the bench (`serve`,
 *                 called by ../screens/BenchPage.tsx before the screen is drawn) no request leaves the page: a GET is
 *                 answered from the recording, a path the recording does not hold is a 404 and anything but a GET is
 *                 refused with a sentence, so the bench sends nothing and changes nothing. No storage, no timer.
 * Depends on:     nothing (the browser's fetch; ./base.ts gives the prefix)
 */
type Answers = Readonly<Record<string, unknown>>;

const seen = new Map<string, unknown>();
let served: Answers | null = null;

/** The bench serves `answers` from now on, nothing else. */
export function serve(answers: Answers): void {
  served = answers;
}

/** The path of a call under the API prefix (`/shows`, `/me/matches`): what a screen asked for. */
function pathOf(input: RequestInfo | URL, prefix: string): string {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const at = url.indexOf(prefix);
  return at < 0 ? url : url.slice(at + prefix.length);
}

const json = (status: number, body: unknown): Response => Response.json(body, { status });

/** The bench's answer: the recorded one, or the refusal that says why there is none. */
function answered(answers: Answers, path: string, method: string): Response {
  if (method !== 'GET') return json(405, { error: 'The screen bench sends nothing.' });
  if (!(path in answers))
    return json(404, { error: 'The recording holds no answer for this path.' });
  return json(200, answers[path]);
}

/** A development page keeps the answer before the client reads it, so a render that follows always finds it. */
async function kept(response: Response, path: string): Promise<Response> {
  if (!import.meta.env.DEV || !response.ok) return response;
  const body: unknown = await response
    .clone()
    .json()
    .catch(() => undefined);
  if (body !== undefined) seen.set(path, body);
  return response;
}

/** The client's `fetch` for the API under `prefix` (`/api`): the page's own, or the bench's recorded answers. */
export function recordedFetch(prefix: string): typeof fetch {
  return async (input, init) => {
    const method = (init?.method ?? 'GET').toUpperCase();
    const path = pathOf(input, prefix);
    if (served !== null) return answered(served, path, method);
    const response = await fetch(input, init);
    return method === 'GET' ? kept(response, path) : response;
  };
}

/** What the page read on `paths` (the ones it has read), for the recording of the screen that read them. */
export function answersOf(paths: readonly string[]): Answers {
  return Object.fromEntries(paths.filter((p) => seen.has(p)).map((p) => [p, seen.get(p)]));
}
