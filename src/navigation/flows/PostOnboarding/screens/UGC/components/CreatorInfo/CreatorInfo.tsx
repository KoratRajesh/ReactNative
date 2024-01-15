import { ProfileIcon, Show, StyledText, UptrendIcon } from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import { Animated, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';

const CreatorInfo = ({
  type,
  handleName,
  usersReached,
}: // onPressHandle,
Props) => {
  return (
    <View style={styles.metricsWrapper}>
      <View style={styles.metrics}>
        <Show when={type === 'UGC_FEATURED_CREATOR'}>
          <Animated.View style={styles.propertyWrapper}>
            <ProfileIcon color={colors.steelBlue} />
            <StyledText variant="b2-m">@{handleName}</StyledText>
            <FastImage
              source={require('@images/UGCFlow/flyingDodge.webp')}
              style={styles.dodge}
            />
          </Animated.View>
        </Show>
        <Show when={usersReached == '0'}>
          <Animated.View style={styles.propertyWrapper}>
            <>
              <UptrendIcon color={colors.steelBlue} />
              <StyledText variant="b2-m">
                {usersReached} users reached
              </StyledText>
            </>
          </Animated.View>
        </Show>
      </View>
    </View>
  );
};

export default CreatorInfo;
