import { View, ViewStyle, Pressable } from 'react-native';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { IconButton, PlusIcon, Show, StyledText } from '@components';
import { Props } from './types';
import { ComplimentSection, ReplyButtonView } from '../..';
import { useMemo } from 'react';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

const MAX_INTERESTS = 6;
const InterestsListField = ({
  variant,
  matchType,
  showEmptyState = false,
  onAddItem,
  likeSectionButton,
  isPokeProfile,
  showReplyButton = false,
  interests,
}: Props) => {
  const interestsList = interests.slice(0, MAX_INTERESTS);
  const backgroundStyles = {
    backgroundColor:
      variant == 'blue' ? colors.common.white : colors.greenShades.matchRecCard,
  };

  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };

  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const chipBg =
    variant == 'green'
      ? colors.greenShades.gShadesGreen_8
      : colors.primary.blueShadesBlue_11;

  const chipTextColor =
    variant == 'green'
      ? colors.typography.vampireBlack
      : colors.typography.onyx;

  const chipBorderColor =
    variant == 'green'
      ? colors.greenShades.greenDull2
      : colors.divider.dividerWhiteDiv;

  const emptySlots = useMemo(() => {
    if (!showEmptyState) return [];
    const currentCount = interests?.length || 0;
    const slotsCount = Math.max(0, MAX_INTERESTS - currentCount);
    return Array.from({ length: slotsCount }, (_, i) => ({
      id: `empty-slot-${currentCount}-${i}`,
    }));
  }, [showEmptyState, interests]);

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (!interests?.length) return undefined;
    return {
      complimentedOnAsset: { id: 0 },
      section: 'USER_INTERESTS',
      meta: {
        userInterests: {
          interests: interests.map((item) => ({
            id: item.id,
            displayName: item.displayName,
            categoryId: item.categoryId,
          })),
        },
      },
    };
  }, [interests]);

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
            My interests
          </StyledText>
          <Show when={!!likeSectionButton}>
            <View style={styles.likeThumbIconWrap}>{likeSectionButton}</View>
          </Show>
        </View>
        <View style={styles.chipWrap}>
          {interestsList.map((item) => (
            <View
              key={item.id}
              style={[
                styles.chipInside,
                { backgroundColor: chipBg, borderColor: chipBorderColor },
              ]}
            >
              <StyledText style={{ color: chipTextColor }} variant="b2-m">
                {item.displayName}
              </StyledText>
            </View>
          ))}
          {showEmptyState && emptySlots.length > 0
            ? emptySlots.map((slot) => (
                <Pressable
                  key={slot.id}
                  style={styles.emptyChipInside}
                  onPress={onAddItem}
                >
                  <IconButton
                    icon={<PlusIcon size={dimensions[3]} />}
                    viewStyle={{ height: 16 }}
                    onPress={onAddItem}
                  />
                  <StyledText
                    style={{ color: colors.typography.onyx }}
                    variant="b2-m"
                  >
                    Add interest
                  </StyledText>
                </Pressable>
              ))
            : null}
        </View>
      </View>
      <Show
        when={showComplimentSection}
        fallback={
          <Show when={showReplyButton}>
            <ReplyButtonView
              borderRadius={16}
              meta={metaData}
              section={'USER_INTERESTS'}
              variant={variant}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={16}
          section="USER_INTERESTS"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default InterestsListField;
