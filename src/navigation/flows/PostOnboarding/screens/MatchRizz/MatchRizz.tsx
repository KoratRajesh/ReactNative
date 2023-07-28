import { ScreenFrame } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PhotoDump, Header } from './components';
import { useMatchSuggestionsQuery } from '@hooks';

const MatchRizz = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const { data: matchList } = useMatchSuggestionsQuery({
    select: (state) => state.pendingMatchList,
  });

  if (!matchList) {
    return null;
  }

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header />
        <PhotoDump
          name={matchList[0].otherUserProfile.firstName}
          photos={matchList[0].otherUserProfile.userMedia}
        />
      </View>
    </ScreenFrame>
  );
};

export default MatchRizz;
