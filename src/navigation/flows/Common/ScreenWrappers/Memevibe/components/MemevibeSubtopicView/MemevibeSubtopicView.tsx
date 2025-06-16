import { Pressable, View } from 'react-native';
import styles from './styles';
import { CrossIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import Tip from '@components/oasis/Tooltip/Tip';
import { Props } from './types';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useEffect, useState } from 'react';

const MemevibeSubtopicView = ({
  onCrossPress,
  data,
  isLeftSide,
  toggleSeed,
  selectedChips,
}: Props) => {
  const isSelected = (tagId: number) => selectedChips.includes(tagId);
  const [showShadow, setShowShadow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowShadow(true);
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      style={[styles.tooltipWrapper, showShadow && styles.shadow]}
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
              isSelected(item.tagId)
                ? {
                    backgroundColor: colors.background.tidalGreen,
                    borderColor: colors.greenShades.greenDull1,
                  }
                : null,
            ]}
            onPress={() => {
              toggleSeed(item, !isSelected(item.tagId), false, index);
            }}
          >
            <StyledText
              variant="c1-m"
              style={
                isSelected(item.tagId)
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
        <Tip color={colors.primary.blueShadesBlue_10} size={12} />
      </View>
    </Animated.View>
  );
};

export default MemevibeSubtopicView;
