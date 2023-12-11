import { View } from 'react-native';
import styles from './styles';
import { Header, HeartDivider } from './components';
import { Show, StyledText } from '@components';
import { colors } from '@foundation';
import { Fragment } from 'react';
const compatible_tags = {
  compatibility_header: 'Your top 3 compatible category is',
  compatible_tags: ['Dark', 'Corporate Humour', 'Psychology'],
};
const CompatibleCategories = () => {
  const renderTags = compatible_tags.compatible_tags.map((item, index) => {
    const isLastItem = index === compatible_tags.compatible_tags.length - 1;
    return (
      <Fragment key={item}>
        <StyledText
          key={item}
          style={{ color: colors.tidalGreen, textAlign: 'center' }}
          variant="h2"
        >
          {item}
        </StyledText>
        <Show when={!isLastItem}>
          <View style={{ alignSelf: 'center' }}>
            <HeartDivider />
          </View>
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <Header title={compatible_tags.compatibility_header} />
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default CompatibleCategories;
