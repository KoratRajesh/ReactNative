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
    score: '-10',
    infoText:
      'Swipe 10+ memes daily to help us learn your vibe for better matches',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Verification completed ✅ Your profile now builds more trust.',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '5/10',
    infoText: 'Complete your profile to get more likes than usual',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '6/10',
    infoText: 'Clear face photos = 10x higher matches. Upload now!',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '-10',
    infoText:
      '<3> people reported you. Improve your behavior or you will get banned',
  },
];

const RecentScoreImpact = ({ navigation,route }: Props) => {
  const { data: recentImpacts } = route?.params as { data: ScoreCheckListProps[] } || { data: [] };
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
        varient="white"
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
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
            }
            onPress={navigateToPrevScreen}
          />
          <OutlinedText variant="h2-pro">Recent score impact</OutlinedText>
        </View>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={recentImpacts||[]}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenFrame>
  );
};

export default RecentScoreImpact;
