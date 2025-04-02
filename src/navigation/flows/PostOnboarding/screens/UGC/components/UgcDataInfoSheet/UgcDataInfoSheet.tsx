import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
const fcInfoData = [
  {
    title: 'Total memes',
    body: 'Count of all memes you uploaded till now to Schmooze memeverse. If you delete any memes, they will not be counted.',
  },
  {
    title: 'Laughs earned',
    body: 'Total right swipes on all your memes till now.',
  },
];
const cnInfoData = [
  {
    title: 'Memes',
    body: 'Count of all memes you uploaded till now to Schmooze profile and memeverse. If you delete any memes, they will not be counted.',
  },
  {
    title: 'Right swipes',
    body: 'Total right swipes on all your memes till now.',
  },
  {
    title: 'Users reached',
    body: 'No. of unique users who have swiped your memes till now.',
  },
];
const UgcDataInfoSheet = ({ forFeaturedCreator }: Props) => {
  const infoData = forFeaturedCreator ? fcInfoData : cnInfoData;
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="h3">
        What do these numbers mean?
      </StyledText>
      <View style={{ gap: 16 }}>
        {infoData.map((item) => (
          <View
            key={item.title}
            style={{ flexDirection: 'row', gap: dimensions[3], flex: 1 }}
          >
            <StyledText>{`\u2022`}</StyledText>
            <StyledText style={{ flex: 1, color: colors.typography.onyx }}>
              <StyledText>{item.title}:</StyledText> {item.body}
            </StyledText>
          </View>
        ))}
      </View>
    </View>
  );
};

export default UgcDataInfoSheet;
