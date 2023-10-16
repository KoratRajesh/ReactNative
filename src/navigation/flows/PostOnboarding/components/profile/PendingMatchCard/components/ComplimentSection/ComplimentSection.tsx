import { Pressable, View, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';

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
};

const ComplimentSection = ({ section, borderRadius, variant }: Props) => {
  const handleComplimentPress = useContext(ComplimentSectionContext);
  const onPressCompliment = () => {
    console.log('Compliment', textMap[section]);
    handleComplimentPress(section);
  };

  const wrapeprStyles: ViewStyle = {
    backgroundColor: variant === 'green' ? colors.darkGreen : colors.blueB1,
    opacity: variant === 'green' ? 1 : 0,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };

  return (
    <View style={[styles.wrapper, wrapeprStyles]}>
      <Pressable style={styles.complimentView} onPress={onPressCompliment}>
        <StyledText style={styles.complimentText} variant="b1">
          Compliment {textMap[section]}
        </StyledText>
        <IconButton
          colorScheme="blue"
          icon={
            <FastImage
              source={require('@images/match-recommendation-screen/thunder.webp')}
              style={styles.complimentButton}
            />
          }
          onPress={onPressCompliment}
        />
      </Pressable>
    </View>
  );
};

export default ComplimentSection;
