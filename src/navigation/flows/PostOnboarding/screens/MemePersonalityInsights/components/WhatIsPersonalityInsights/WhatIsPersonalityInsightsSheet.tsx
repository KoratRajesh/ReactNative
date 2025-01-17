import { StyledText, TipsIcon } from '@components';
import { FlatList, View } from 'react-native';
import styles from './styles';
import { useFetchInitData } from '@hooks';
import { DataItem } from './types';

const WritingBioTipsSheet = () => {
  const { data: bioGuide } = useFetchInitData({
    select: (data) => data.bioGuide,
  });

  const renderItem = ({ item, index }: { item: DataItem; index: number }) => (
    <View style={styles.row}>
      <StyledText style={styles.index} variant="b2-m">
        {index + 1}.
      </StyledText>
      <StyledText style={styles.text}>
        <StyledText style={styles.info1} variant="b2-m">
          {`${item.title}: `}
        </StyledText>
        <StyledText style={styles.info2} variant="b2-m">
          {item.description}
        </StyledText>
      </StyledText>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TipsIcon />
        <StyledText variant="h3">Writing a great Bio</StyledText>
      </View>
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={bioGuide}
        renderItem={renderItem}
      />
    </View>
  );
};

export default WritingBioTipsSheet;
