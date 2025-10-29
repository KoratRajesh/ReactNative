import * as Crypto from 'expo-crypto';

import type {
  Callbacks,
  ConversationConfig,
  ConversationStatus,
} from '../types';
import { extractConversationIdFromToken, getSandboxToken } from '../tokenUtils';
import { useCallback, useState } from 'react';

export const useConversationSession = (
  callbacksRef: { current: Callbacks },
  setStatus: (status: ConversationStatus) => void,
  setConnect: (connect: boolean) => void,
  setToken: (token: string) => void,
  setConversationId: (conversationId: string) => void,
  tokenFetchUrl?: string
) => {
  const [overrides, setOverrides] = useState<ConversationConfig['overrides']>(
    {}
  );
  const [customLlmExtraBody, setCustomLlmExtraBody] =
    useState<ConversationConfig['customLlmExtraBody']>(null);
  const [dynamicVariables, setDynamicVariables] = useState<
    ConversationConfig['dynamicVariables']
  >({});
  const [userId, setUserId] = useState<ConversationConfig['userId']>(undefined);

  const startSession = useCallback(
    async (config: ConversationConfig) => {
      try {
        setStatus('connecting');
        callbacksRef.current.onStatusChange?.({ status: 'connecting' });

        setOverrides(config.overrides || {});
        setCustomLlmExtraBody(config.customLlmExtraBody || null);
        setDynamicVariables(config.dynamicVariables || {});
        setUserId(config.userId);

        let conversationToken: string;

        if (config.conversationToken) {
          conversationToken = config.conversationToken;
        } else if (config.agentId) {
          console.info(
            'Getting conversation token for agentId:',
            config.agentId
          );

          conversationToken = await getSandboxToken();
        } else {
          throw new Error('Either conversationToken or agentId is required');
        }

        const extractedConversationId =
          extractConversationIdFromToken(conversationToken);
        console.log('extractedConversationId', extractedConversationId);
        setConversationId(Crypto.randomUUID());

        setToken(conversationToken);
        setConnect(true);
      } catch (error) {
        setStatus('disconnected');
        callbacksRef.current.onStatusChange?.({ status: 'disconnected' });
        callbacksRef.current.onError?.(error as string);
        throw error;
      }
    },
    [callbacksRef, setStatus, setConnect, setToken, setConversationId]
  );

  const endSession = useCallback(async () => {
    try {
      setConnect(false);
      setToken('');
      setStatus('disconnected');
      callbacksRef.current.onStatusChange?.({ status: 'disconnected' });
      callbacksRef.current.onDisconnect?.({ reason: 'user' });
    } catch (error) {
      callbacksRef.current.onError?.(error as string);
      throw error;
    }
  }, [callbacksRef, setConnect, setToken, setStatus]);

  return {
    startSession,
    endSession,
    overrides,
    customLlmExtraBody,
    dynamicVariables,
    userId,
  };
};
