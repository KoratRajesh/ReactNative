import { View } from 'react-native';
import styles from './styles';
import { PlatformList } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import { useEffect, useState } from 'react';
import {
  SHAREABLE_PLATFORM_LIST,
  useBookmarkHelper,
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useShareMemeMutation,
} from '@hooks';
import { checkIsAppInstalled } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/utils';
import { PlatformTile } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components';
import { ScrollView } from 'react-native-gesture-handler';
import { Props } from './types';
import { BookmarkIcon } from '@components';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { RelateNavigationProp } from '../../types';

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
  const { updateMemesData } = useBookmarkHelper();
  const [bookmarkId, setBookmarkId] = useState(memeInfo.bookmarkId ?? -1);
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({
    onSuccess: (_, variables) => updateMemesData([variables.bookmarkId]),
  });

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
        color={colors.steelBlue}
        fillColor={isSelected ? colors.steelBlue : colors.transparent}
        size={20}
        strokeWidth={2}
      />
    </View>
  );
};
