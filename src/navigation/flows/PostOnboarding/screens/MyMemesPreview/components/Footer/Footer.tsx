import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import type { IComplimentFooter, Props } from './types';
import { ReactNode } from 'react';
import { useNavigation } from '@react-navigation/native';
import { MatchSuggestionScreenNavigationProp } from '../../../MatchSuggestion/screens/SuggestionScreen/types';

const Footer = ({ footerType, currentIndex, meme }: Props) => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const onPressCompliment = () => {
    navigation.navigate('Compliment', {
      section: 'MEMES',
      index: currentIndex,
      meta: {
        meme,
      },
    });
  };
  let renderFooter: ReactNode = null;
  switch (footerType) {
    case 'compliment':
      renderFooter = <ComplimentFooter onPressCompliment={onPressCompliment} />;
      break;

    default:
      break;
  }
  return (
    <>
      <View style={styles.dividerWrapper}>
        <Divider />
      </View>
      {renderFooter}
    </>
  );
};

export default Footer;

const ComplimentFooter = ({ onPressCompliment }: IComplimentFooter) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPressCompliment}>
      <FastImage
        resizeMode="contain"
        source={require('@images/common/GreenFlash.webp')}
        style={{ aspectRatio: 1, height: 20 }}
      />
      <StyledText style={{ color: colors.white }}>Compliment Meme</StyledText>
    </Pressable>
  );
};
