import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ColoredText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';

const wordsToHighlightInPov = ['bookmarked', 'related', 'liked', 'shared'];

const CommonInsightsFooter = ({
  variant,
  prompt,
  matchProfilePhoto,
}: Props) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const profilePicture = userMedia?.[0]?.photoUrl ?? '';
  const backgroundColor =
    variant == 'blue' ? colors.paleBlue : colors.darkGreen;

  return (
    <View style={[styles.footer, { backgroundColor }]}>
      <LinearGradient colors={['#102E42', '#000000']} style={styles.insights}>
        <View style={styles.innerInsights}>
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={styles.profilePicture}
          />
          <ColoredText highLightWords={wordsToHighlightInPov} text={prompt} />
          <FastImage
            source={{ uri: profilePicture }}
            style={styles.profilePicture}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

export default CommonInsightsFooter;
