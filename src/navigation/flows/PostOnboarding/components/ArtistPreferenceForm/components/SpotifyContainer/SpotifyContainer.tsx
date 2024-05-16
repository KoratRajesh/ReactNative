import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import type { Props } from './types';
import styles from './styles';

const SpotifyContainer = ({ onPress }: Props) => {
  return (
    <Pressable style={styles.spotifyContainer} onPress={onPress}>
      <View style={styles.spotifyTitle}>
        <FastImage
          source={require('@images/common/Spotify.webp')}
          style={styles.spotifyIcon}
        />
        <StyledText>Add via Spotify</StyledText>
      </View>
      <ArrowIcon color={colors._newColors.primary.yaleBlue} />
    </Pressable>
  );
};

export default SpotifyContainer;
