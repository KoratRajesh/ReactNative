import { useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import {
  BottomSheet,
  BottomSheetRef,
  InfoIcon,
  ProfileIcon,
  Show,
  StyledText,
  UptrendIcon,
} from '@components';
import { colors } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';
import UgcDataInfoSheet from '../UgcDataInfoSheet';

const CreatorInfo = ({
  type,
  handleName,
  usersReached,
}: // onPressHandle,
Props) => {
  const infoSheetRef = useRef<BottomSheetRef>(null);

  return (
    <Show when={type === 'UGC_FEATURED_CREATOR'}>
      <>
        <View style={styles.metrics}>
          <Animated.View
            style={{
              flexDirection: 'row',
              gap: 4,
              alignItems: 'center',
            }}
          >
            <ProfileIcon color={colors.steelBlue} size={12} />
            <StyledText variant="b2-m">@{handleName}</StyledText>
            <FastImage
              source={require('@images/UGCFlow/flyingDodge.webp')}
              style={styles.dodge}
            />
          </Animated.View>
          <Animated.View
            style={{
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <Show when={usersReached !== '0'}>
              <>
                <UptrendIcon color={colors.steelBlue} />
                <StyledText variant="b2-m">
                  {usersReached} users reached
                </StyledText>
              </>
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
          </Animated.View>
          <Pressable
            style={styles.infoIcon}
            onPress={() => infoSheetRef.current?.present()}
          >
            <InfoIcon color={colors.steelBlue} />
          </Pressable>
        </View>
        <BottomSheet ref={infoSheetRef}>
          <UgcDataInfoSheet />
        </BottomSheet>
      </>
    </Show>
  );
};

export default CreatorInfo;
