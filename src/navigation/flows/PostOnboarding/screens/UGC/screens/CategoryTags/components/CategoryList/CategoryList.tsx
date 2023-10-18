import { View, FlatList } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';
import styles from './styles';

const CategoryList = () => {
  const renderItem = () => {
    return (
      <View style={styles.categoryItem}>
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
  return (
    <FlatList
      bounces={false}
      contentContainerStyle={styles.categoryList}
      data={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default CategoryList;
