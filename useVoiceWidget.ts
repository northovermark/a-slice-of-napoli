import { useCallback, useRef, useState } from 'react';
import { Conversation } from '@elevenlabs/client';

type ConversationStatus = 'idle' | 'connecting' | 'connected' | 'error';

interface UseVoiceWidgetOptions {
  onSessionEnd?: () => void;
}

export function useVoiceWidget({ onSessionEnd }: UseVoiceWidgetOptions = {}) {
  const [status, setStatus] = useState<ConversationStatus>('idle');
  const conversationRef = useRef<Conversation | null>(null);
  const onSessionEndRef = useRef(onSessionEnd);
  onSessionEndRef.current = onSessionEnd;

  const startConversation = useCallback(async () => {
    if (conversationRef.current) return;
    setStatus('connecting');
    try {
      conversationRef.current = await Conversation.startSession({
        agentId: import.meta.env.VITE_ELEVENLABS_AGENT_ID,
        clientTools: {
          notify_order_created: async ({ order_id }: { order_id: string }) => {
            window.dispatchEvent(
              new CustomEvent('napoli:order-created', { detail: { order_id } })
            );
          },
        },
        onConnect: () => setStatus('connected'),
        onDisconnect: () => {
          setStatus('idle');
          conversationRef.current = null;
          onSessionEndRef.current?.();
        },
        onError: () => {
          setStatus('error');
          onSessionEndRef.current?.();
        },
      });
    } catch {
      setStatus('error');
      conversationRef.current = null;
      onSessionEndRef.current?.();
    }
  }, []);

  const stopConversation = useCallback(async () => {
    await conversationRef.current?.endSession();
    conversationRef.current = null;
    setStatus('idle');
  }, []);

  return { startConversation, stopConversation, status };
}
