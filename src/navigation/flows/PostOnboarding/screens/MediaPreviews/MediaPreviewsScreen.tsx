import { View } from 'react-native';
import type { Props, RenderedComponentProps } from './types';
import styles from './styles';
import {
  Bingelist,
  PersonalityInsight,
  PhotoDump,
  Playlist,
} from './components';
import { ReactNode } from 'react';

const MediaPreviewsScreen = ({ navigation, route }: Props) => {
  const { data, field, index, matchType } = route.params;

  const onTapClose = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onTapCompliment = (index: number) => {
    console.log('===> ' + field + ' == ' + index);
  };

  return (
    <View style={styles.wrapper}>
      <RenderedFieldList
        data={data}
        index={index}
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
}: RenderedComponentProps) => {
  let componentToRender: ReactNode = null;

  switch (section) {
    case 'Bingelist':
      componentToRender = (
        <Bingelist
          index={index}
          showCompliment={showCompliment}
          bingeList={data.otherUserProfile.watchlist.map(
            (item) => item.thumbnailUrl
          )}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'Playlist':
      componentToRender = (
        <Playlist
          index={index}
          playlist={data.otherUserProfile.artists}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'POV':
      //TODO: if needed
      break;
    case 'Photodump':
      componentToRender = (
        <PhotoDump
          index={index}
          photos={data.otherUserProfile.userMedia}
          showCompliment={showCompliment}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
        />
      );
      break;
    case 'Memes':
      //TODO: if needed
      break;
    case 'Meme insight':
      componentToRender = (
        <PersonalityInsight
          index={index}
          insights={data.otherUserProfile.userMemeInsights}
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
