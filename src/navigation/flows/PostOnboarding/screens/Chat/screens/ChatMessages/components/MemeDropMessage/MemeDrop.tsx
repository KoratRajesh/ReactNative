import { View } from 'react-native';
import styles from './styles';
import { Image } from 'expo-image';
import { Props } from './types';
import { StyledText } from '@components';
const MemeDrop = ({ imageUrl, descriptionMeta }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image contentFit="contain" source={imageUrl} style={styles.image} />
      <View style={styles.descriptionWrapper}>
        <Image
          source={require('@images/chat-screen/meme-drop.webp')}
          style={styles.descriptionImage}
        />
        <StyledText variant="c1-m">
          {descriptionMeta != ''
            ? descriptionMeta
            : 'Look at what you both liked recently!'}
        </StyledText>
      </View>
    </View>
  );
};

export default MemeDrop;
