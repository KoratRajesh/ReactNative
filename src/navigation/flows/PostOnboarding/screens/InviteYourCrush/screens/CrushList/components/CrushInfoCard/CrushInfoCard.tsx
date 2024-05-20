import { Show, StyledText } from '@components';
import { colors } from '@foundation';

import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import styles from './styles';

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
      ? colors._newColors.semantics.aquaGreen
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
    <Pressable style={styles.wrapper} onPress={onPress}>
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
            <LinearGradient
              end={[0, 1]}
              start={[0, 0]}
              style={styles.gradient}
              colors={[
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0.220454)',
                'rgba(0, 0, 0, 0.8)',
              ]}
            />
            <View style={styles.metaDataWrapper}>
              <StyledText
                style={{ color: colors._newColors.common.white }}
                variant="h4"
              >
                {data.name}
              </StyledText>
              <View style={[styles.chip, { backgroundColor: chipColor }]}>
                <StyledText variant="c1-m">{chipText}</StyledText>
              </View>
            </View>
          </View>
        }
      >
        <LinearGradient
          colors={gradientColorsMap[state]}
          style={styles.stateGradient}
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
              color: colors._newColors.common.white,
            }}
          >
            {name.length > 18 ? name.slice(0, 18) + '...' : name}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors._newColors.typography.tDisabled,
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
