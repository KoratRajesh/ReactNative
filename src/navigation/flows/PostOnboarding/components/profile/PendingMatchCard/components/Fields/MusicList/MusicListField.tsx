import { Pressable, View, ViewStyle } from 'react-native';
import { IconButton, PlusIcon, Show, StyledText, TileChip } from '@components';
import { useModalDisclosure } from '@hooks';
import styles from './styles';
import type { Props } from './types';
import { colors, dimensions } from '@foundation';
import ComplimentSection from '../../ComplimentSection';
import { FlatList } from 'react-native-gesture-handler';
import { ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { useMemo } from 'react';

const MusicListField = ({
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
  useModalDisclosure();
  const interestList = data.map((artist) => ({
    contentUrl: artist.thumbnailUrl,
    title: artist.name,
    externalId: artist.externalId,
  }));

  const renderChip = ({
    item,
    index,
  }: {
    item: typeof interestList[0];
    index: number;
  }) => {
    const showModal = () => {
      if (showPreview && onTapPreview) onTapPreview(index);
    };
    return (
      <Pressable key={item.externalId} onPress={showModal}>
        <TileChip
          background="white"
          imageUrl={item.contentUrl}
          label={item.title}
          variant={variant === 'blue' ? 'experimental' : 'pending-match'}
        />
      </Pressable>
    );
  };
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
    const { externalId: id, thumbnailUrl: url, name } = data[0];
    return {
      complimentedOnAsset: { id, url },
      section: 'ARTISTS',
      meta: { artists: { id, url, name } },
    };
  }, [data]);

  return (
    <View style={{ gap: showReplyButton ? 0 : 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !(showComplimentSection || showReplyButton)
            ? bottomBorderStyles
            : null,
        ]}
      >
        <View style={styles.headerWrap}>
          <StyledText style={styles.title} variant="h4">
            My playlist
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
            data={interestList}
            keyExtractor={(item) => item.externalId}
            renderItem={renderChip}
            scrollEnabled={interestList.length > 1}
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
              section="ARTISTS"
              variant={variant}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={16}
          section="ARTISTS"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default MusicListField;
