import { StyledText } from '@components';
import styles from './styles';
import { BlurView } from 'expo-blur';

const MainPhotoTag = () => {
  return (
    <BlurView intensity={20} style={styles.wrapper} tint="dark">
      <StyledText style={styles.text} variant="c2-m">
        Main photo
      </StyledText>
    </BlurView>
  );
};

export default MainPhotoTag;
