import { View } from 'react-native';
import type { Props, RenderedComponentProps } from './types';
import styles from './styles';
import {
  Bingelist,
  PersonalityInsight,
  PhotoDump,
  Playlist,
  PovCards,
  UgcMemes,
} from './components';
import { ReactNode, useCallback } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const MediaPreviewsScreen = ({ navigation, route }: Props) => {
  const { data, field, index, matchType, profileNudgePrompted, otherUserId } =
    route.params;

  const onTapClose = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onTapCompliment = useCallback(
    (index: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Preview,
        eventName: 'compliment CTA clicked',
        properties: { section: field },
      });
      const itemIndex =
        field === 'ARTISTS' || field === 'WATCHLIST' ? 0 : index;
      navigation.navigate('Compliment', {
        section: field,
        index: itemIndex,
        nudgePrompted: profileNudgePrompted ?? false,
        flow: 'normal',
      });
    },
    [field, navigation, profileNudgePrompted]
  );

  return (
    <View style={styles.wrapper}>
      <RenderedFieldList
        data={data}
        index={index}
        otherUserId={otherUserId}
        section={field}
        showCompliment={matchType === 'pending'}
        onTapClose={onTapClose}
        onTapCompliment={onTapCompliment}
      />
    </View>
  );
};

export default MediaPreviewsScreen;

const RenderedFieldList = ({
  index,
  section,
  data,
  onTapClose,
  showCompliment,
  onTapCompliment,
  otherUserId,
}: RenderedComponentProps) => {
  let componentToRender: ReactNode = null;

  switch (section) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          index={index}
          showCompliment={showCompliment}
          bingeList={data?.otherUserProfile.watchlist.map(
            (item) => item.thumbnailUrl
          )}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={data?.otherUserProfile.artists}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovCards
          index={index}
          povDetails={data?.matchCompatibility.pov}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={index}
          photos={data?.otherUserProfile.userMedia}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'UGC_MEMES':
      componentToRender = (
        <UgcMemes
          index={index}
          memes={data?.otherUserProfile.ugcUserData.profileUgcMemes.items}
          otherUserId={otherUserId}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );

      break;
    case 'USER_MEME_INSIGHTS':
      componentToRender = (
        <PersonalityInsight
          index={index}
          insights={data?.otherUserProfile.userMemeInsights}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    default:
      break;
  }

  return componentToRender;
};
