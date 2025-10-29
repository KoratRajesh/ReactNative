export const extractConversationIdFromToken = (token: string): string => {
  try {
    const tokenPayload = JSON.parse(atob(token.split('.')[1]));
    const roomId = tokenPayload.video?.room || '';

    return roomId.match(/(conv_[a-zA-Z0-9]+)/)?.[0] || '';
  } catch (error) {
    console.warn('Could not extract conversation ID from token');
    return '';
  }
};

// export const getConversationToken = async (
//   agentId: string,
//   tokenFetchUrl?: string
// ): Promise<string> => {
//   const baseUrl =
//     tokenFetchUrl || 'https://api.elevenlabs.io/v1/convai/conversation/token';
//   const response = await fetch(
//     `${baseUrl}?agent_id=${agentId}&source=react_native_sdk&version=${PACKAGE_VERSION}`
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(`Failed to get conversation token: ${data.detail.message}`);
//   }

//   if (!data.token) {
//     throw new Error('No conversation token received from API');
//   }

//   return data.token;
// };

export const getSandboxToken = async (): Promise<string> => {
  const response = await fetch(
    `https://cloud-api.livekit.io/api/sandbox/connection-details`,
    {
      headers: {
        'X-Sandbox-ID': 'schmooze-h7z8f5',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        participant_name: 'test',
      }),
      method: 'POST',
    }
  );

  const data = await response.json();

  return data.participantToken;
};
