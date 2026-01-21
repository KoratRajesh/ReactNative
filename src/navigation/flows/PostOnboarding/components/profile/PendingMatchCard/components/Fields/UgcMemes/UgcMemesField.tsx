import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from '@d11/react-native-fast-image';

import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { AllUgcMemesSheet } from '@navigation/flows/PostOnboarding/screens/UGC/components';

import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  PinIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import ComplimentSection from '../../ComplimentSection';

import { Blurhash } from 'react-native-blurhash';
import styles from './styles';
import type { Props } from './types';
import { NewUgcMeme } from '@types';
import { useNavigation } from '@react-navigation/native';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const GREEN_BORDER = '#A1B565';
const BLUE_BORDER = colors.divider.dividerBlueDiv;
const UgcMemesField = ({
  data,
  ownerName,
  variant,
  flow,
  totalCount,
  otherUserId,
  matchType,
  profileNudgePrompted = false,
  likeSectionButton,
  onTapPreview,
  startTime = 0,
  backgroundTime = 0,
  show2xBlocker,
  profileID,
  userProfile,
  isPokeProfile,
  showReplyButton = false,
  undoFrom,
  aiSearchProfile,
}: Props) => {
  const showPreview = likeSectionButton ? false : true;
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageDimensions, setImageDimensions] = useState({
    height: 0,
    width: 0,
  });
  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const navigateToMemesPreview = useCallback(
    (index: number) => {
      // ashamed! Fixed
      if (flow === 'match') {
        navigation.navigate('MyMemesPreview', {
          otherUserId: otherUserId,
          index,
          flow: variant === 'green' ? 'pendingMatch' : 'schmoozedYou',
          profileNudgePrompted,
        });
      } else {
        navigation.navigate('UGC', {
          screen: 'UgcMemePreview',
          params: { index, publishSection: 1 },
        });
      }
    },
    [flow, navigation, otherUserId, profileNudgePrompted, variant]
  );

  const allMemesSheet = useRef<BottomSheetRef>(null);
  const sheetTitle = `${ownerName}'s memes`;
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };
  const onPressItem = useCallback(
    (item: NewUgcMeme, index: number) => {
      if (!showPreview) return;
      if (flow !== 'self-profile') {
        if (onTapPreview) {
          onTapPreview(index);
        } else {
          navigateToMemesPreview(index);
        }
      }
    },
    [flow, navigateToMemesPreview, onTapPreview, showPreview]
  );

  const presentAllMemesSheet = () => allMemesSheet.current?.present();

  const onPressViewAll = () => {
    if (flow === 'edit-profile') {
      navigation.navigate('UGC', {
        screen: 'MemeProfile',
        params: { canGoBack: true },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGC,
        eventName: 'View All press',
      });
      presentAllMemesSheet();
    }
  };

  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const renderItem = ({ item, index }) => {
    const isVideo = item.mediaType === 'video';
    return (
      <Pressable
        key={item.externalId}
        style={styles.tileWrapper}
        onLayout={(e) => setImageDimensions(e.nativeEvent.layout)}
        onPress={() => onPressItem(item, index)}
      >
        <View
          style={[
            styles.tile,
            {
              borderColor: variant === 'green' ? GREEN_BORDER : BLUE_BORDER,
              borderWidth: 1.2,
              width: itemWidth,
            },
          ]}
        >
          <Blurhash
            blurhash={item.contentBlurhash}
            style={StyleSheet.absoluteFillObject}
          />
          <FastImage
            resizeMode="contain"
            source={{ uri: item.thumbnailUrl }}
            style={styles.image}
          />
          <Show when={item.isPinned}>
            <View style={styles.pin}>
              <PinIcon
                color={colors.common.white}
                fillColor={colors.common.white}
                size={dimensions[4]}
              />
            </View>
          </Show>
        </View>
        <Show when={isVideo}>
          <FastImage
            source={require('@images/UGCFlow/MemePreview.webp')}
            style={[
              styles.playButton,
              {
                top: imageDimensions.height / 2 - 16,
                left: imageDimensions.width / 2 - 16,
              },
            ]}
          />
        </Show>
        <Show when={!!likeSectionButton}>
          <View key={item.ugcMemeId} style={styles.likeThumbIconWrap}>
            {likeSectionButton?.(item.ugcMemeId)}
          </View>
        </Show>
      </Pressable>
    );
  };

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (!data?.length) return undefined;
    const meme = data[currentIndex];
    return {
      complimentedOnAsset: {
        id: meme?.ugcMemeId ?? 0,
        url: meme?.url ?? '',
      },
      section: 'UGC_MEMES',
      meta: {
        ugcMemes: {
          id: meme?.ugcMemeId ?? 0,
          url: meme?.url ?? '',
          thumbnailUrl: meme?.thumbnailUrl ?? '',
          contentType: meme?.mediaType ?? '',
        },
      },
    };
  }, [currentIndex, data]);

  return (
    <View style={{ gap: showReplyButton ? 0 : 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          variant == 'blue' ? bottomBorderStyles : null,
        ]}
      >
        <View style={styles.header}>
          <StyledText style={styles.title} variant="h4">
            My memes ({totalCount})
          </StyledText>
          <Show when={totalCount > (flow === 'match' ? 4 : 0) && showPreview}>
            <TextButton
              colorScheme="blue"
              icon={<ArrowIcon color={colors.primary.yaleBlue} />}
              label={flow == 'edit-profile' ? 'Edit' : 'View All'}
              onPress={onPressViewAll}
            />
          </Show>
        </View>
        <FlatList
          disableIntervalMomentum
          horizontal
          pagingEnabled
          bounces={false}
          contentContainerStyle={{ paddingHorizontal: dimensions[11] }}
          data={data}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          renderItem={renderItem}
          scrollEnabled={data.length > 1}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth + gutter}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
        />
      </View>
      <Show
        when={showComplimentSection}
        fallback={
          <Show when={showReplyButton}>
            <ReplyButtonView
              borderRadius={16}
              meta={metaData}
              section="UGC_MEMES"
              variant={variant}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={16}
          meta={{ index: currentIndex }}
          section="UGC_MEMES"
          variant={variant}
        />
      </Show>
      <BottomSheet ref={allMemesSheet} snapPoints={['90%']}>
        <AllUgcMemesSheet
          aiSearchProfile={aiSearchProfile}
          backgroundTime={backgroundTime}
          flow={flow}
          otherUserId={otherUserId}
          profileID={profileID}
          profileNudgePrompted={profileNudgePrompted}
          show2xBlocker={show2xBlocker}
          startTime={startTime}
          title={sheetTitle}
          undoFrom={undoFrom}
          userProfile={userProfile}
          variant={variant}
        />
      </BottomSheet>
    </View>
  );
};

export default UgcMemesField;
