import {
  BackWithShaftIcon,
  InfoIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const ICON_COLOR = '#6A8F00';

const FreshStartScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
  };
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon color={colors.tfBlue} size={dimensions[4]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
        <View style={styles.outerWrapper}>
          <FastImage />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
            }}
          >
            To a new beginning! 🥂
          </StyledText>
          <StyledText
            style={{
              textAlign: 'center',
              color: colors.onyxBlue,
            }}
          >
            Do brush up your profile to match your new vibe, we’ll do the rest
            ;)
          </StyledText>
          <View style={styles.innerWrapper} />
          <View
            style={{
              flexDirection: 'row',
              gap: dimensions[2],
              alignItems: 'center',
            }}
          >
            <InfoIcon color={ICON_COLOR} />
            <StyledText
              style={{
                color: colors.onyxBlue,
              }}
            >
              Once you start fresh, you might see some memes and profiles again
            </StyledText>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default FreshStartScreen;
