import { Divider, ScreenFrame, Show } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BingeList,
  Header,
  PhotoDump,
  Playlist,
  PovMemes,
  Prompt,
} from './components';
import { useMatchSuggestionsQuery } from '@hooks';
import { ScrollView } from 'react-native-gesture-handler';
import { Props } from './types';
const MatchRizz = ({ route }: Props) => {
  console.log(route.params);
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: Math.max(bottom, dimensions[5]),
  };

  const { data: matchList } = useMatchSuggestionsQuery({
    select: (state) => state.pendingMatchList,
  });

  if (!matchList) {
    return null;
  }
  const name = matchList[0].otherUserProfile.firstName;

  const getHasData = (field?: string | Array<unknown>) => {
    return !!field && field.length > 0;
  };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header />
        <ScrollView
          contentContainerStyle={styles.innerWrapper}
          showsVerticalScrollIndicator={false}
        >
          <PhotoDump
            name={name}
            photos={matchList[0].otherUserProfile.userMedia}
          />
          <SectionDivider />
          <PovMemes
            name={name}
            povMemes={matchList[0].matchCompatibility.pov}
          />
          <Show
            when={
              getHasData(matchList[0].otherUserProfile.bio) &&
              getHasData(matchList[0].otherUserProfile.prompt)
            }
          >
            <>
              <SectionDivider />
              <Prompt
                answer={matchList[0].otherUserProfile.bio}
                name={name}
                prompt={matchList[0].otherUserProfile.prompt}
              />
            </>
          </Show>
          <Show when={getHasData(matchList[0].otherUserProfile.watchlist)}>
            <>
              <SectionDivider />
              <BingeList
                bingeList={matchList[0].otherUserProfile.watchlist}
                name={name}
              />
            </>
          </Show>
          <Show when={getHasData(matchList[0].otherUserProfile.artists)}>
            <>
              <SectionDivider />
              <Playlist
                name={name}
                playlist={matchList[0].otherUserProfile.artists}
              />
            </>
          </Show>
        </ScrollView>
      </View>
    </ScreenFrame>
  );
};

export default MatchRizz;

const SectionDivider = () => (
  <View style={{ marginTop: 8, paddingHorizontal: 20 }}>
    <Divider color={colors.dividerBlue} />
  </View>
);
