import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  SHAREABLE_PLATFORM_LIST,
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useShareMemeMutation,
} from '@hooks';
import { useEffect, useState } from 'react';

import { BookmarkIcon } from '@components';
import { PlatformList } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import { PlatformTile } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components';
import { Props } from './types';
import { RelateNavigationProp } from '../../types';
import { ScrollView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import { checkIsAppInstalled } from '@utils';
import { colors } from '@foundation';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const PlatformSection = ({ memeInfo }: Props) => {
  const shareMutation = useShareMemeMutation();
  const navigation = useNavigation<RelateNavigationProp>();
  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>({
    list: [
      {
        id: null,
        iosPackageName: null,
        packageName: null,
        name: 'Bookmark',
      },
    ],
    isInitialized: false,
  });

  const [bookmarkId, setBookmarkId] = useState(memeInfo.bookmarkId ?? -1);
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const onBookmarkPress = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (bookmarkId < 0) {
      const postId = memeInfo.id;
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({ postId });
      setBookmarkId(bookmarkId);
    } else {
      await deleteBookmarkMutation.mutateAsync({ bookmarkId });
      setBookmarkId(-1);
    }
  };

  const onPlatformPress = async (item) => {
    /**
     * id for "download" is 11. Wherever possible, number comparision should be
     * preferred over string comparision. The data is in platformList.ts for now
     * but later on it has to be fetched from backend.
     */
    if (item.name === 'Bookmark') {
      await onBookmarkPress();
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.RelateScreen,
        eventName: 'External share',
        properties: { memeId: memeInfo.id, platform: item.name },
      });
      shareMutation.mutate({
        contentType: memeInfo.contentType,
        contentUrl: memeInfo.shareUrl,
        memeId: memeInfo.id,
        type: 'external',
        platformId: item.id,
        platformName: item.name,
        flow: 'post',
      });
      if (item.name !== 'Others') {
        setTimeout(() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          }
        }, 1700);
      }
    }
  };

  useEffect(() => {
    const checkAllPlatforms = async () => {
      const installedPlatformList: PlatformList = [];

      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform);
        if (isInstalled) {
          const platformsToIgnore = ['Facebook'];
          if (!platformsToIgnore.includes(platform.name)) {
            installedPlatformList.push(platform);
          }
        }
      }
      setInstalledPlatformsData((data) => {
        // installedPlatformList.push(...data.list);
        installedPlatformList.splice(
          installedPlatformList.length - 1,
          0,
          ...data.list
        );
        return {
          isInitialized: true,
          list: installedPlatformList,
        };
      });
    };

    checkAllPlatforms();
  }, []);

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        scrollEnabled
        bounces={false}
        scrollEventThrottle={0}
        showsHorizontalScrollIndicator={false}
      >
        <View style={{ marginLeft: 16, gap: 12, flexDirection: 'row' }}>
          {installedPlatformsData.list.map((item) => {
            const nameFragments = item.name.split('_');
            return (
              <PlatformTile
                key={item.id}
                bookmarkChild={<BookmarkChild isSelected={bookmarkId >= 0} />}
                title={nameFragments[1] ?? nameFragments[0]}
                onPress={() => onPlatformPress(item)}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default PlatformSection;

const BookmarkChild = ({ isSelected }) => {
  return (
    <View style={styles.bookmarkWrapper}>
      <BookmarkIcon
        color={colors.primary.yaleBlue}
        size={20}
        strokeWidth={2}
        fillColor={
          isSelected ? colors.primary.yaleBlue : colors.common.transparent
        }
      />
    </View>
  );
};
