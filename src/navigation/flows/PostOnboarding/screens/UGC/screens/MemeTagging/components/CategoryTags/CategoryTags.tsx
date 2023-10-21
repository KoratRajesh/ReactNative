import { useFetchAllUgcTags } from '@hooks';
import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';

const CategoryTags = () => {
  const { data: categoriesData } = useFetchAllUgcTags({
    select: (data) => data.categories,
  });

  return (
    <View style={styles.wrapper}>
      <StyledText>{categoriesData?.header}</StyledText>
      {/* {renderTags} */}
    </View>
  );
};

export default CategoryTags;
