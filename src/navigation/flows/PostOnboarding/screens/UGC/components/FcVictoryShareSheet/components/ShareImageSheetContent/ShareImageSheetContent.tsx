import FastImage from '@d11/react-native-fast-image';
import PeopleSectionGroup from '../PeopleSectionGroup';
import PlatformSection from '../PlatformSection';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import styles from './styles';

const ShareImageSheetContent = ({
  data,
  onContactsOpen,
  onSubmit,
  onSearchOpen,
}: Props) => {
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
          source={{ uri: data.shareImage }}
          style={styles.image}
        />
      </View>
      <View style={styles.header}>
        <PlatformSection
          contentUrl={data.shareImage}
          leaderboardId={data.leaderboardId}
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
