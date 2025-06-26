import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { ScoreCheckListProps } from '../../types';
import { FlatList } from 'react-native-gesture-handler';
import ScoreCheckListTile from '../ScoreCheckListTile';
import InstructionWidget from '../InstructionWidget';

const checkList: ScoreCheckListProps[] = [
  {
    color: colors.semantics.aquaGreen,
    score: '5/10',
    infoText: 'complete profiles get more likes than usual',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '6/10',
    infoText: 'Clear face photos = 10x higher matches. Upload now!',
  },
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText: `You're 20 but you’re looking for 29+?Set age near 20 for safer matches.`,
  },
];

const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
  return (
    <ScoreCheckListTile
      color={item.color}
      infoText={item.infoText}
      score={item.score}
    />
  );
};

const ScoringCriteriaDetailSheet = ({ type }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h3">{type}</StyledText>
      <InstructionWidget
        heading={'Boost your score now'}
        items={[
          {
            title: 'Swipe a few memes now',
            icon: require('@assets/images/behaviour-score/meter.webp'),
            description: '+10',
          },
          {
            title: 'Swipe a few memes now',
            icon: require('@assets/images/behaviour-score/meter.webp'),
            description: '+10',
          },
          {
            title: 'Swipe a few memes now',
            icon: require('@assets/images/behaviour-score/meter.webp'),
            description: '+10',
          },
        ]}
      />
      <View style={styles.checkListWrap}>
        <View style={styles.checkListTitle}>
          <FastImage
            source={require('@images/common/checklist-Icon.webp')}
            style={styles.checkListIcon}
          />
          <StyledText variant="h4">Checklist</StyledText>
        </View>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={checkList}
          renderItem={renderItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default ScoringCriteriaDetailSheet;
