import { Chip, CrossIcon, PlusIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const CategorySection = ({ category }: Props) => {
  const renderTags = category.groups.map((tag) => {
    return (
      <Chip
        key={tag.id}
        isSelected={false}
        label={tag.name}
        onIconPress={() => console.log('remove tag icon')}
      />
    );
  });
  return (
    <View>
      <View style={styles.header}>
        <View style={styles.categoryTitle}>
          <FastImage
            style={styles.categoryImage}
            source={{
              uri: category.url,
            }}
          />
          <StyledText>{category.name}</StyledText>
        </View>
        <Pressable onPress={() => console.log('remove icon')}>
          <CrossIcon size={dimensions[5]} />
        </Pressable>
      </View>
      <View style={styles.seedsSection}>
        {renderTags}
        <Chip
          isSelected
          colorScheme="paleBlue"
          icon={<PlusIcon color={colors.blueTypo} />}
          iconPosition="left"
          label="Add"
          onPress={() => console.log('point')}
        />
      </View>
    </View>
  );
};

export default CategorySection;
