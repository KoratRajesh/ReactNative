import { View } from 'react-native';
import { Chip, StyledText } from '@components';

import styles from './styles';
import FastImage from 'react-native-fast-image';

const tags = {
  seeds: [
    { id: '1', name: 'My Profile' },
    { id: '2', name: 'Schmooze memeverse' },
  ],
  header: 'Post this meme to',
};

const MemeSourceSection = () => {
  const renderTags = tags.seeds.map((tag) => {
    const isSelected = false;
    return (
      <View key={tag.id}>
        <Chip
          isSelected={isSelected ?? false}
          label={tag.name}
          onPress={() => console.log(tag)}
        />
      </View>
    );
  });
  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <StyledText variant="h4">{tags.header}</StyledText>
        <FastImage
          source={require('@images/common/question-circle.webp')}
          style={{ height: 16, aspectRatio: 1 }}
        />
      </View>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default MemeSourceSection;
