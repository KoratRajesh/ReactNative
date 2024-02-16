import {
  ArrowIcon,
  ProfileIcon,
  Show,
  StyledText,
  TextButton,
  UptrendIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
import { Animated, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';

const CreatorInfo = ({
  type,
  handleName,
  usersReached,
  onPressHandle,
}: Props) => {
  return (
    <Show when={type === 'UGC_FEATURED_CREATOR'}>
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
            style={styles.dodge}
            source={{
              uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/flyingDodge_kezjqy.webp',
            }}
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
          <Show when={!!onPressHandle}>
            <TextButton
              colorScheme="blue"
              icon={<ArrowIcon size={dimensions[3]} />}
              label="Edit Handle"
              onPress={onPressHandle}
            />
          </Show>
        </Animated.View>
      </View>
    </Show>
  );
};

export default CreatorInfo;
