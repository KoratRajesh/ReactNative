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

const RecentScoreImpact = ({ navigation, route }: Props) => {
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
        infoTextArray={item.infoTextArray}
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
          data={route?.params?.list ?? []}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenFrame>
  );
};

export default RecentScoreImpact;
