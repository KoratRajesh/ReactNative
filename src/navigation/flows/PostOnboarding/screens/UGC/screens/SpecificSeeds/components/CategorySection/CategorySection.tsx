import { Chip, CrossIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { dimensions } from '@foundation';

const seeds = [
  'Avengers: Endgame',
  'The Shawshank Redemption',
  'The Godfather',
  'Pulp Fiction',
  'The Dark Knight',
  'Fight Club',
  'Inception',
  'The Matrix',
  'Goodfellas',
  'Interstellar',
];

const CategorySection = () => {
  const renderTags = seeds.map((tag) => (
    <Chip
      key={tag}
      isSelected
      icon={<CrossIcon />}
      label={tag}
      onIconPress={() => console.log('remove tag icon')}
    />
  ));
  return (
    <View>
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
      <View style={styles.seedsSection}>{renderTags}</View>
    </View>
  );
};

export default CategorySection;
