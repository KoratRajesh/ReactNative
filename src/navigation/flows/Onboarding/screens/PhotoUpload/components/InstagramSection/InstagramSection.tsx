import { View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { StyledText } from '@components';
import { styles } from './styles';

const InstagramSection = () => {
  return (
    <View style={styles.instagram}>
      <Image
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
