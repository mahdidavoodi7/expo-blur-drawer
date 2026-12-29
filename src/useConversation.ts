import { useCallback, useEffect, useRef, useState } from 'react';

export type Message = { id: number; from: 'me' | 'them'; text: string };

const START: Omit<Message, 'id'>[] = [
  {
    from: 'them',
    text: 'Morning! You land in Lisbon at 12:05 on Friday. It will be sunny and 19 degrees all weekend.',
  },
  { from: 'me', text: 'Perfect. What should we do first?' },
  {
    from: 'them',
    text: 'Drop the bags and walk down to the river before it gets busy. The market hall is close by, and lunch there is easy with six people.',
  },
  {
    from: 'them',
    text: 'I would keep Belém for Saturday morning, while the bakery line is still short.',
  },
  { from: 'me', text: 'Love it. Can you find somewhere for dinner with a view?' },
  {
    from: 'them',
    text: 'Found one. Alfama Terrace looks out over the old town, and it has a table for six on Friday at 20:00.',
  },
  { from: 'me', text: 'That’s the one\nBook it, by the window if you can' },
];

const ANSWERS = [
  'Booked. Friday at 20:00, six people, by the window. I put it in your calendar too.',
  'On it. Give me a minute and I’ll have a few options for you.',
  'Good idea. I added it to the plan for Saturday afternoon.',
  'Done. Anything else before you pack?',
];

/** A small scripted chat, so sending a message gets an answer. */
export function useConversation() {
  const [messages, setMessages] = useState<Message[]>(() =>
    START.map((message, id) => ({ ...message, id }))
  );
  const [isTyping, setIsTyping] = useState(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const answerCount = useRef(0);

  const answer = useCallback((typingAfter: number, answerAfter: number) => {
    timers.current.forEach(clearTimeout);
    timers.current = [
      setTimeout(() => setIsTyping(true), typingAfter),
      setTimeout(() => {
        const text = ANSWERS[answerCount.current++ % ANSWERS.length]!;
        setIsTyping(false);
        setMessages((all) => [...all, { id: all.length, from: 'them', text }]);
      }, answerAfter),
    ];
  }, []);

  useEffect(() => {
    answer(0, 9000);
    return () => timers.current.forEach(clearTimeout);
  }, [answer]);

  const send = useCallback(
    (text: string) => {
      setIsTyping(false);
      setMessages((all) => [...all, { id: all.length, from: 'me', text }]);
      answer(900, 3200);
    },
    [answer]
  );

  return { messages, isTyping, send, startCount: START.length };
}
