import type { Callbacks, ClientToolsConfig } from './types';

import { LiveKitRoom } from '@livekit/react-native';
import type { LocalParticipant } from 'livekit-client';
import { MessageHandler } from './MessageHandler';
// @ts-nocheck - pnpm hoisting causes duplicate React type definitions
import React from 'react';

interface LiveKitRoomWrapperProps {
  children: React.ReactNode;
  serverUrl: string;
  token: string;
  connect: boolean;
  onConnected: () => void;
  onDisconnected: () => void;
  onError: (error: Error) => void;
  roomConnected: boolean;
  callbacks: Callbacks;
  onParticipantReady: (participant: LocalParticipant) => void;
  sendMessage: (message: unknown) => void;
  clientTools: ClientToolsConfig['clientTools'];
  updateCurrentEventId?: (eventId: number) => void;
}

export const LiveKitRoomWrapper = ({
  children,
  serverUrl,
  token,
  connect,
  onConnected,
  onDisconnected,
  onError,
  roomConnected,
  callbacks,
  onParticipantReady,
  sendMessage,
  clientTools,
  updateCurrentEventId,
}: LiveKitRoomWrapperProps) => {
  return (
    <LiveKitRoom
      audio={true}
      connect={connect}
      serverUrl={serverUrl}
      token={token}
      video={false}
      options={{
        adaptiveStream: { pixelDensity: 'screen' },
      }}
      onConnected={onConnected}
      onDisconnected={onDisconnected}
      onError={onError}
    >
      <MessageHandler
        callbacks={callbacks}
        clientTools={clientTools}
        isConnected={roomConnected}
        sendMessage={sendMessage}
        updateCurrentEventId={updateCurrentEventId}
        onReady={onParticipantReady}
      />
      {children as any}
    </LiveKitRoom>
  );
};
