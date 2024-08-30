import { View } from 'react-native';
import type { Props } from './types';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { InnerShadowView, Show, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';

const TILE_BUTTON_SHADOW = {
  x: 0,
  y: dimensions[1],
};

const ProfileCard = ({
  isSelected,
  title,
  subtitle,
  photoUrl,
  activeItems,
}: Props) => {
  return (
    <View
      style={[
        styles.wrapper,
        isSelected ? styles.wrapperSelected : styles.wrapperUnselected,
      ]}
    >
      <View style={styles.topInfo}>
        <StyledText variant="c1">Created 30 days ago</StyledText>
        <SelectionButton isSelected={isSelected} />
      </View>
      <View style={styles.picRow}>
        <FastImage source={{ uri: photoUrl }} style={styles.avatar} />
        <View style={styles.textWrapper}>
          {/* {`${profile.firstName ?? '-'}, ${age}`} */}
          {/* Login: {truncateText(profile.userLoginMethod, 40)} */}
          <StyledText>{title}</StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
            {subtitle}
          </StyledText>
        </View>
      </View>
      <Show when={!!activeItems}>
        <View style={styles.chipWrapper}>
          {activeItems?.map((chip) => (
            <MetaDataChip key={chip} isSelected={isSelected} text={chip} />
          ))}
        </View>
      </Show>
    </View>
  );
};

export default ProfileCard;

const SelectionButton = ({ isSelected }) => (
  <Show fallback={<View style={styles.unselectedButton} />} when={isSelected}>
    <InnerShadowView
      shadowOffset={TILE_BUTTON_SHADOW}
      style={styles.selectedButton}
    >
      <TickIcon color={colors.common.white} size={dimensions[3.5]} />
    </InnerShadowView>
  </Show>
);

const MetaDataChip = ({
  text,
  isSelected,
}: {
  text: string;
  isSelected: boolean;
}) => (
  <View
    style={[
      styles.chip,
      isSelected ? styles.chipSelected : styles.chipUnselected,
    ]}
  >
    <StyledText
      variant="c1-m"
      style={{
        color: isSelected
          ? colors.greenShades.gShadesGreen_4
          : colors.primary.yaleBlue,
      }}
    >
      {text}
    </StyledText>
  </View>
);
