import { Pressable, View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { colors } from '@foundation';

import { IconButton, StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import { useContext } from 'react';
import { ComplimentSectionContext } from '../CardContent/CardContent';

export const textMap = {
  POV_MEMES: 'memes',
  PHOTO_DUMP: 'photo',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
  USER_MEME_INSIGHTS: 'personality',
};

const ComplimentSection = ({
  section,
  borderRadius,
  variant,
  meta,
  bgColor,
  onPress,
}: Props) => {
  const handleComplimentPress = useContext(ComplimentSectionContext);
  const onPressCompliment = () => {
    if (onPress) onPress();
    handleComplimentPress(section, meta);
  };

  const wrapeprStyles: ViewStyle = {
    backgroundColor:
      bgColor ??
      (variant === 'green'
        ? colors.greenShades.matchRecCard
        : colors.common.transparent),
    opacity: variant === 'green' ? 1 : 0,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };

  return (
    <Pressable
      style={[styles.wrapper, wrapeprStyles]}
      onPress={onPressCompliment}
    >
      <View style={styles.complimentView}>
        <StyledText style={styles.complimentText} variant="b1">
          Compliment {textMap[section]}
        </StyledText>
        <IconButton
          colorScheme="darkblue"
          icon={
            <FastImage
              source={require('@images/match-recommendation-screen/thunder-white.webp')}
              style={styles.complimentButton}
            />
          }
          onPress={onPressCompliment}
        />
      </View>
    </Pressable>
  );
};

export default ComplimentSection;
