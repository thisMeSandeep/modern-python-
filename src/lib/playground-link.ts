/** The code travels in the link itself, so it can be shared and needs no server. */
export const playgroundHref = (code: string) =>
  `/playground/#${new URLSearchParams({ code }).toString()}`;

export const codeFromHash = (hash: string) =>
  new URLSearchParams(hash.replace(/^#/, '')).get('code') || undefined;
