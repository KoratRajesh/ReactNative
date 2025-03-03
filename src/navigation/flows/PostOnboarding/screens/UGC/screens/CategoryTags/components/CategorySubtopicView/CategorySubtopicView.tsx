import { Pressable, View } from 'react-native';
import { CrossIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Props } from './types';
import styles from './styles';
import { useMemeTaggingData } from '@hooks';
import { CommonSeed } from '@api/v3/ugc/types';
import TipWithBorder from '@components/oasis/Tooltip/TipWithBorder';

const CategorySubtopicView = ({
  onCrossPress,
  data,
  isLeftSide,
  toggleSeed,
  mainTopicID,
}: Props) => {
  const { data: taggingData } = useMemeTaggingData();

  const isSelected = (seed: CommonSeed) => {
    if (!taggingData) return false;
    const mapCopy = new Map(taggingData.currentMeme.categories);
    const mainTopic = mapCopy.get(mainTopicID);
    if (mainTopic) {
      const updatedGroups = new Map(mainTopic.groups);
      return updatedGroups.has(seed.tagId);
    }
    return false;
  };

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.tooltipInsideWrap}>
        <StyledText
          style={{ color: colors.typography.vampireBlack }}
          variant="b2-m"
        >
          Choose a sub-topic you like (optional)
        </StyledText>
        <Pressable style={styles.crossIcon} onPress={onCrossPress}>
          <CrossIcon color={colors.primary.yaleBlue} size={dimensions[5]} />
        </Pressable>
      </View>
      <View style={styles.subcategoryWrap}>
        {data.map((item, index) => (
          <Pressable
            key={`${item}-${index}`}
            style={[
              styles.chipWrapper,
              isSelected(item)
                ? {
                    backgroundColor: colors.background.tidalGreen,
                    borderColor: colors.greenShades.greenDull1,
                  }
                : null,
            ]}
            onPress={() => {
              toggleSeed(item, !isSelected(item), false, index);
            }}
          >
            <StyledText
              variant="c1-m"
              style={
                isSelected(item)
                  ? styles.selectedSubTopicName
                  : styles.normalSubTopicName
              }
            >
              {item.tagTitle}
            </StyledText>
          </Pressable>
        ))}
      </View>
      <View
        style={[
          styles.tooltipIcon,
          isLeftSide ? styles.leftTooltipIcon : styles.rightTooltipIcon,
        ]}
      >
        <TipWithBorder
          borderColor={colors.divider.dividerBlueDiv}
          borderWidth={1}
          color={colors.primary.blueShadesBlue_11}
          size={dimensions[4]}
        />
      </View>
    </Animated.View>
  );
};

export default CategorySubtopicView;
