import { Pressable, View, ViewStyle } from 'react-native';
import ImageWithSkeleton from '../../../../ImageWithSkeleton';
import { IconButton, PlusIcon, Show, StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import ComplimentSection from '../../ComplimentSection';
import { colors, dimensions } from '@foundation';
import { ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { useMemo } from 'react';

const BingeListField = ({
  data,
  variant,
  matchType,
  showEmptyState = false,
  onAddItem,
  likeSectionButton,
  onTapPreview,
  isPokeProfile,
  showReplyButton = false,
}: Props) => {
  const showPreview = likeSectionButton ? false : true;
  const interestList = data.map((artist) => ({
    contentUrl: artist.thumbnailUrl,
    title: artist.name,
    externalId: artist.externalId,
  }));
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

  const renderItem = ({ item, index }) => {
    const showModal = () => {
      if (showPreview && onTapPreview) onTapPreview(index);
    };
    return (
      <Pressable
        key={item.externalId}
        style={styles.tileWrapper}
        onPress={showModal}
      >
        <View style={styles.tile}>
          <ImageWithSkeleton
            imageStyle={styles.image}
            source={{ uri: item.thumbnailUrl }}
            variant={variant}
          />
        </View>
        <StyledText numberOfLines={1} style={styles.tileName} variant="b2-m">
          {item.name}
          {/* {item.name.length > 18 ? item.name.slice(0, 15) + '...' : item.name} */}
        </StyledText>
      </Pressable>
    );
  };

  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const placeholders = Array(4).fill({});
  const renderEmptyCards = ({ index }) => {
    return (
      <Pressable key={`empty-card-${index}`}>
        <Pressable style={styles.emptyCardWrapper} onPress={onAddItem}>
          <View>
            <IconButton
              icon={
                <PlusIcon color={colors.common.white} size={dimensions[3]} />
              }
              onPress={onAddItem}
            />
          </View>
        </Pressable>
      </Pressable>
    );
  };

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (!data?.length) return undefined;
    const { externalId: id, thumbnailUrl, name } = data[0];
    return {
      complimentedOnAsset: { id, url: thumbnailUrl },
      section: 'WATCHLIST',
      meta: { watchlist: { id, url: thumbnailUrl, name } },
    };
  }, [data]);

  return (
    <View style={{ gap: showReplyButton ? 0 : 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !(showComplimentSection || showReplyButton) || !showReplyButton
            ? bottomBorderStyles
            : null,
        ]}
      >
        <View style={styles.headerWrap}>
          <StyledText style={styles.title} variant="h4">
            My binge list
          </StyledText>
          <Show when={!!likeSectionButton}>
            <View style={styles.likeThumbIconWrap}>{likeSectionButton}</View>
          </Show>
        </View>
        <Show
          when={!showEmptyState}
          fallback={
            <FlatList
              horizontal
              contentContainerStyle={styles.emptyDataContentStyle}
              data={placeholders}
              renderItem={renderEmptyCards}
              showsHorizontalScrollIndicator={false}
            />
          }
        >
          <FlatList
            horizontal
            contentContainerStyle={styles.dataContentStyle}
            data={data}
            renderItem={renderItem}
            scrollEnabled={interestList.length > 2}
            showsHorizontalScrollIndicator={false}
          />
        </Show>
      </View>
      <Show
        when={showComplimentSection}
        fallback={
          <Show when={showReplyButton}>
            <ReplyButtonView
              borderRadius={16}
              meta={metaData}
              section={'WATCHLIST'}
              variant={variant}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={16}
          section="WATCHLIST"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default BingeListField;
