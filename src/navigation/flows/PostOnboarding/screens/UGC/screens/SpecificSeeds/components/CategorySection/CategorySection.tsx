import { CrossIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { dimensions } from '@foundation';

const CategorySection = () => {
  return (
    <View style={styles.header}>
      <View style={styles.categoryTitle}>
        <FastImage
          style={styles.categoryImage}
          source={{
            uri: 'https://res.cloudinary.com/schmooze/image/upload/v1697624448/app-assets/globe-with-lights_1_s60e2v.png',
          }}
        />
        <StyledText>Relationship & Dating</StyledText>
      </View>
      <Pressable onPress={() => console.log('remove icon')}>
        <CrossIcon size={dimensions[5]} />
      </Pressable>
    </View>
  );
};

export default CategorySection;
