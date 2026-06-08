import { useCallback, useRef, useState } from 'react';

/**
 * useRamaiChat — hook de chat minimal, branché sur le backend RAG.
 * ---------------------------------------------------------------
 * Remplace `useChat` du Vercel AI SDK : ce dernier a changé d'API entre les
 * versions majeures (les helpers `input`/`handleSubmit`/`isLoading`/`append`
 * ont disparu en v5+), ce qui faisait que le formulaire n'appelait plus
 * `preventDefault` → la page se rechargeait à l'envoi.
 *
 * Notre backend renvoie un simple flux `text/plain` (pas le protocole de
 * messages du SDK), donc un `fetch` + lecture de `ReadableStream` est le plus
 * direct et le plus stable. On expose volontairement LA MÊME forme que l'ancien
 * `useChat` pour ne rien changer d'autre dans le composant.
 *
 * @param {{ api: string, headers?: Record<string,string>, initialMessages?: Array }} opts
 */
const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function useChat({ api, headers = {}, initialMessages = [] }) {
  const [messages, setMessagesState] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Ref miroir des messages : évite les closures périmées dans append/stream.
  const messagesRef = useRef(initialMessages);
  const headersRef = useRef(headers);
  headersRef.current = headers;

  const setMessages = useCallback((updater) => {
    setMessagesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      messagesRef.current = next;
      return next;
    });
  }, []);

  // Envoie l'historique au backend et streame la réponse de l'assistant.
  const stream = useCallback(async (history) => {
    setIsLoading(true);
    const assistantId = uid();
    setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }]);

    try {
      // Le token peut avoir changé depuis le rendu (session invité créée en
      // async) → on relit l'en-tête Authorization au moment de l'appel.
      const token = (typeof localStorage !== 'undefined' && localStorage.getItem('token')) || '';
      const res = await fetch(api, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...headersRef.current,
        },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m)),
        );
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: '⚠️ Connexion interrompue. Veuillez réessayer.' }
            : m,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }, [api, setMessages]);

  // Ajoute un message (utilisateur) puis déclenche la réponse.
  const append = useCallback((message) => {
    if (isLoading) return;
    const userMsg = { id: uid(), role: message.role || 'user', content: message.content };
    const history = [...messagesRef.current, userMsg];
    setMessages(history);
    stream(history);
  }, [isLoading, setMessages, stream]);

  const handleInputChange = useCallback((e) => setInput(e.target.value), []);

  // ⭐ La correction du bug : on bloque la soumission native (plus de refresh).
  const handleSubmit = useCallback((e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');
    append({ role: 'user', content: text });
  }, [input, isLoading, append]);

  return { messages, input, handleInputChange, handleSubmit, isLoading, append, setMessages };
}
