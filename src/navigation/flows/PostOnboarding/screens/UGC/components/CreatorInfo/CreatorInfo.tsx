import { useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import {
  BottomSheet,
  BottomSheetRef,
  InfoIcon,
  ProfileIcon,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';
import UgcDataInfoSheet from '../UgcDataInfoSheet';
import { useAppAssets } from '@hooks';

const CreatorInfo = ({
  type,
  handleName,
  usersReached,
  showUsersReached,
}: Props) => {
  const { data: flyingDodge } = useAppAssets({
    select: (data) => data.other.flyingDodge,
  });
  const infoSheetRef = useRef<BottomSheetRef>(null);

  return (
    <>
      <View style={styles.metrics}>
        <Show when={type === 'UGC_FEATURED_CREATOR'}>
          <Animated.View style={styles.innerWrapper}>
            <ProfileIcon color={colors.primary.yaleBlue} size={12} />
            <StyledText variant="b2-m">@{handleName}</StyledText>
            <FastImage
              style={styles.dodge}
              source={{
                uri: flyingDodge,
              }}
            />
          </Animated.View>
        </Show>
        <Show when={showUsersReached}>
          <Animated.View style={styles.infoWrapper}>
            <FastImage
              source={require('@images/common/uptrend.webp')}
              style={{ height: 12, aspectRatio: 1 }}
            />
            <StyledText variant="b2-m">{usersReached} users reached</StyledText>
            <Pressable
              style={styles.infoIcon}
              onPress={() => infoSheetRef.current?.present()}
            >
              <InfoIcon color={colors.primary.yaleBlue} />
            </Pressable>
          </Animated.View>
        </Show>
      </View>
      <BottomSheet ref={infoSheetRef}>
        <UgcDataInfoSheet />
      </BottomSheet>
    </>
  );
};

export default CreatorInfo;
