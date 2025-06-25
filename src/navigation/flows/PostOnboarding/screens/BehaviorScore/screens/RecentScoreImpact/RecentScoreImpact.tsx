import { Props } from './types';
import { View } from 'react-native';
import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { FlatList } from 'react-native-gesture-handler';
import { ScoreCheckListProps } from '../../types';
import { ScoreCheckListTile } from '../../components';

const list: ScoreCheckListProps[] = [
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText:
      'Swipe 10+ memes daily to help us learn your vibe for better matches',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Don’t swipe memes in a rush. React  honestly!',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Verify your profile to build trust and stand out from the rest',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Having clear face photos get 10x more matches.',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Having clear face photos get 10x more matches.',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Having clear face photos get 10x more matches.',
  },
];

const RecentScoreImpact = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
    return (
      <ScoreCheckListTile
        color={item.color}
        infoText={item.infoText}
        score={item.score}
      />
    );
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.background.white}
                size={dimensions[5]}
              />
            }
            onPress={navigateToPrevScreen}
          />
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            Recent score impact
          </OutlinedText>
        </View>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={list}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenFrame>
  );
};

export default RecentScoreImpact;
