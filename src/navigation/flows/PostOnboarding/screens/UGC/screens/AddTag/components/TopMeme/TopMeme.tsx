import { View } from 'react-native';
import { Image } from 'expo-image';
import { CrossIcon, IconButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import type { CrossButtonProps, Props } from './types';
import { styles } from './styles';

const TopMeme = ({ imageURI }: Props) => {
  return (
    <View style={styles.memeContainer}>
      <View>
        <Image source={imageURI} style={styles.topMeme} />
        <CrossButton onPress={() => console.log('hey there')} />
      </View>
      <StyledText style={styles.metaText}>Meme 1 of 3</StyledText>
    </View>
  );
};

export default TopMeme;

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<CrossIcon color={colors.white} size={dimensions[3]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};
