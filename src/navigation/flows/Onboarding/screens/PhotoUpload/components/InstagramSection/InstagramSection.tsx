import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { styles } from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const InstagramSection = ({ fromBottomSheet = false }: Props) => {
  const extraStyles = {
    backgroundColor: fromBottomSheet ? colors.chillGrey1 : colors.white,
  };
  return (
    <View style={[styles.instagram, extraStyles]}>
      <FastImage
        source={require('@images/Onboarding/Instagram.webp')}
        style={styles.instagramImage}
      />
      <View style={styles.instagramText}>
        <StyledText style={styles.text} variant="b2-m">
          Select photos from instagram
        </StyledText>
        <Pressable>
          <StyledText style={styles.connect} variant="b2-m">
            Connect
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default InstagramSection;
