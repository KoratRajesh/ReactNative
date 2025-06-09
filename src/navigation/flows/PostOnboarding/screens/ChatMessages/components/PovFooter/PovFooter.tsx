import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ColoredText, StyledText } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';
import { colors, gradients } from '@foundation';

const wordsToHighlightInPov = ['bookmarked', 'related', 'liked', 'shared'];

export const CommonInsightsFooter = ({ prompt, matchProfilePhoto }: Props) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  const profilePicture = userMedia?.[0]?.photoUrl ?? '';

  return (
    <LinearGradient colors={gradients.extraDarkBlue} style={styles.insights}>
      <View style={styles.innerInsights}>
        <FastImage
          source={{ uri: profilePicture }}
          style={styles.profilePicture}
        />
        <ColoredText
          highLightWords={wordsToHighlightInPov}
          normalColor={colors.common.white}
          text={prompt}
        />
        <FastImage
          source={{ uri: matchProfilePhoto }}
          style={styles.profilePicture}
        />
      </View>
    </LinearGradient>
  );
};

export const GenericFooter = ({ prompt }: { prompt: string }) => {
  return (
    <LinearGradient
      colors={gradients.extraDarkBlue}
      style={styles.upperDodgeContainer}
    >
      <StyledText numberOfLines={2} style={styles.dodgeText} variant="b2-m">
        {prompt}
      </StyledText>
    </LinearGradient>
  );
};
