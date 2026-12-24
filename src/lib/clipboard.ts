import { useState } from 'react';

/** Merkt sich, welcher Text zuletzt kopiert wurde, damit der Knopf „Kopiert“ zeigen kann. */
export function useCopy() {
  const [copied, setCopied] = useState('');
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch {
      setCopied('');
      window.prompt('Text kopieren:', text);
    }
  }
  return { copied, copy };
}
