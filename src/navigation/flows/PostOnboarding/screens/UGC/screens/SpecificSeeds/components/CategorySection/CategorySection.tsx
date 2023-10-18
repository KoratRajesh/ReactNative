import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const CategorySection = () => {
  return (
    <View style={styles.header}>
      <FastImage
        style={styles.categoryImage}
        source={{
          uri: 'https://res.cloudinary.com/schmooze/image/upload/v1697624448/app-assets/globe-with-lights_1_s60e2v.png',
        }}
      />
      <StyledText>Relationship & Dating</StyledText>
    </View>
  );
};

export default CategorySection;
