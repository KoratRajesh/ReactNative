import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Pressable, Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Props } from './types';

const SNOOZED_COLOR = '#FDA69B';
const U1_SCHMOOZE_COLOR = '#E7FF9C';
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
  COMPATIBILITY_SURGE: '🚀Compatibility',
  LEFT_THE_APP: 'Left the app',
  NOT_ACTIVE: 'Not active',
};

const CrushInfoCard = ({ data, onPress }: Props) => {
  const { name, state } = data;
  const chipColor =
    state === 'MATCH_CREATED'
      ? colors.aquamarineGreen
      : state === 'USER_SNOOZED' || state === 'OTHER_USER_SNOOZED'
      ? SNOOZED_COLOR
      : U1_SCHMOOZE_COLOR;

  let chipText = '';

  switch (state) {
    case 'MATCH_CREATED':
      chipText = `It's a match !`;
      break;
    case 'OTHER_USER_SNOOZED':
      chipText = `Snoozed you`;
      break;
    case 'USER_SNOOZED':
      chipText = `You've snoozed`;
      break;
    case 'USER_SCHMOOZED':
      chipText = `You've schmoozed`;
      break;
    case 'OTHER_USER_SCHMOOZED':
      chipText = `Schmoozed you`;
      break;
  }

  return (
    <Pressable
      style={{
        alignSelf: 'center',
        borderRadius: dimensions[4],
        aspectRatio: 1,
        margin: dimensions[1],
        width: (Dimensions.get('screen').width - 48) / 2,
        overflow: 'hidden',
      }}
      onPress={onPress}
    >
      <Show
        when={state in gradientColorsMap}
        fallback={
          <View
            style={{
              flex: 1,
            }}
          >
            <FastImage
              source={{ uri: data.profilePhoto }}
              style={{ flex: 1 }}
            />
            <View
              style={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                gap: 4,
              }}
            >
              <StyledText style={{ color: colors.white }} variant="h4">
                {data.name}
              </StyledText>
              <View
                style={{
                  paddingHorizontal: 4,
                  paddingVertical: 1,
                  borderRadius: 12,
                  backgroundColor: chipColor,
                }}
              >
                <StyledText variant="c1-m">{chipText}</StyledText>
              </View>
            </View>
          </View>
        }
      >
        <LinearGradient
          colors={gradientColorsMap[state]}
          style={{
            flex: 1,
            alignContent: 'center',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FastImage
            source={require('@images/common/doodle-white.webp')}
            style={{
              ...StyleSheet.absoluteFillObject,
            }}
          />
          <StyledText
            variant="h4"
            style={{
              color: colors.white,
            }}
          >
            {name.length > 18 ? name.slice(0, 18) + '...' : name}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.silverStoneGray,
            }}
          >
            {infoMap[state]}
          </StyledText>
        </LinearGradient>
      </Show>
    </Pressable>
  );
};

export default CrushInfoCard;
