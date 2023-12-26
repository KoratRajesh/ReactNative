import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ColoredText } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const wordsToHighlightInPov = ['bookmarked', 'related', 'liked', 'shared'];

const CommonInsightsFooter = ({ prompt, matchProfilePhoto }: Props) => {
  console.log(matchProfilePhoto, 'matchProfilePhoto', prompt);

  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  const profilePicture = userMedia?.[0]?.photoUrl ?? '';

  return (
    <LinearGradient colors={['#102E42', '#000000']} style={styles.insights}>
      <View style={styles.innerInsights}>
        <FastImage
          source={{ uri: profilePicture }}
          style={styles.profilePicture}
        />
        <ColoredText
          highLightWords={wordsToHighlightInPov}
          normalColor={colors.white}
          text={prompt}
        />
        {/* <StyledText style={{ color: colors.white }} variant="b2-m">
          Hey there!
        </StyledText> */}
        <FastImage
          source={{ uri: profilePicture }}
          style={styles.profilePicture}
        />
      </View>
    </LinearGradient>
  );
};

export default CommonInsightsFooter;
