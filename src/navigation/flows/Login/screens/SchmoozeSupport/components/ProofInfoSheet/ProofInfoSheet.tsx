import { StyledText } from '@components';
import { FlatList, View } from 'react-native';
import styles from './styles';

const ProofInfoSheet = () => {
  const data = [
    'Share a screenshot of your PAN Card, Driving license, Voter ID, Aadhaar Card, or other govt. issued document for us to confirm your correct date of birth.',
    'Make sure your ID is clearly visible with good, natural lighting.',
  ];

  const renderItem = ({ item }: { item: string }) => (
    <View style={styles.row}>
      <StyledText style={styles.index} variant="h4">
        •{' '}
      </StyledText>
      <StyledText style={styles.text}>
        <StyledText style={styles.info1} variant="b2-m">
          {item}
        </StyledText>
      </StyledText>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText variant="h3">Proof of date of birth</StyledText>
      </View>
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={data}
        renderItem={renderItem}
      />
    </View>
  );
};

export default ProofInfoSheet;
