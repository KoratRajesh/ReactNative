import { Show, StyledText } from '@components';

import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Props } from './types';

const CrushInfoCard = ({ data, onPress }: Props) => {
  const { name, state } = data;
  const gradientColorsMap = {
    INVITE_SENT: ['#0C728A', '#06162E'],
    CRUSH_ON_APP: ['#213D28', '#6D8D4E'],
    NOT_COMPATIBLE: ['#A7452A', '#632A1B', '#3A150B'],
    COMPATIBILITY_SURGE: ['#213D28', '#6D8D4E'],
    LEFT_THE_APP: ['#A7452A', '#632A1B', '#3A150B'],
    NOT_ACTIVE: ['#A7452A', '#632A1B', '#3A150B'],
  };

  const infoMap = {
    INVITE_SENT: 'Invite Sent',
    CRUSH_ON_APP: 'Crush is on app',
    NOT_COMPATIBLE: '🙅🏻‍♂️ Not compatible',
    COMPATIBILITY_SURGE: 'Compatibility',
    LEFT_THE_APP: 'Left the app',
    NOT_ACTIVE: 'Not active ',
  };

  return (
    <Pressable
      style={{
        borderRadius: 16,
        padding: 12,
      }}
      onPress={onPress}
    >
      <Show when={state in gradientColorsMap}>
        <LinearGradient colors={gradientColorsMap[state]}>
          <FastImage
            source={require('@images/common/doodle-white.webp')}
            style={{
              ...StyleSheet.absoluteFillObject,
            }}
          />
          <StyledText>{name}</StyledText>
          <StyledText>{infoMap[state]}</StyledText>
        </LinearGradient>
      </Show>
    </Pressable>
  );
};

export default CrushInfoCard;
