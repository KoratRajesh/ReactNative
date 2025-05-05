// import Clipboard from '@react-native-clipboard/clipboard';
import FastImage from 'react-native-fast-image';
import PeopleSectionGroup from '../PeopleSectionGroup';
import PlatformSection from '../PlatformSection';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
// import Toast from 'react-native-toast-message';
import { View } from 'react-native';
import styles from './styles';

const ShareImageSheetContent = ({
  data,
  // selectedChatrooms,
  // setSelectedChatrooms,
  onContactsOpen,
  onSubmit,
  onSearchOpen,
}: // onSearchOpen,
Props) => {
  const onCopyPress = () => {};

  return (
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      style={styles.wrapper}
    >
      <View style={styles.headerTitleWrapper}>
        <FastImage
          resizeMode="contain"
          // source={{ uri: data.shareUrl }}
          source={{ uri: `data:image/png;base64,${data.shareImageBase64}` }}
          style={styles.image}
        />
      </View>
      <View style={styles.header}>
        <PlatformSection
          contentUrl={data.shareImageBase64}
          onCopyPress={onCopyPress}
          onPlatformPress={onSubmit}
        />
      </View>
      <PeopleSectionGroup
        data={data}
        onContactsOpen={onContactsOpen}
        onSearchOpen={onSearchOpen}
        onSubmit={onSubmit}
      />
    </ScrollView>
  );
};

export default ShareImageSheetContent;
