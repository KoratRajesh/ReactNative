import { View } from 'react-native';
import styles from './styles';
import { Image } from 'expo-image';
import { IconButton, StyledText } from '@components';
import { Props } from './types';

const Compliment = ({ photo }: Props) => {
  console.log(typeof photo);
  return (
    <View style={styles.wrapper}>
      <Image source={photo} style={styles.image} />
      <StyledText style={styles.text} variant="b1-m">
        Add your compliment
      </StyledText>
      <IconButton
        icon={
          <Image
            source={require('@images/match-recommendation-screen/thunder.webp')}
            style={styles.thunderIcon}
          />
        }
      />
    </View>
  );
};

export default Compliment;
