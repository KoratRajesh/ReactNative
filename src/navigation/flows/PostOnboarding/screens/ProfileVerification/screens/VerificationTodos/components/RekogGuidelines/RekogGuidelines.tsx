import { TextStyle, View, ViewStyle } from 'react-native';

import { Chip, CrossIcon, StyledText, TickIcon } from '@components';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { GuidelineItemProps, Props } from './types';
import { useMemo } from 'react';
import { convertBase100ToHex } from '@utils';

const borderIcon = '#1E282C';
const borderChip = '#1A3239';
const metaMap = {
  todos: {
    opacity: 8,
    header: 'When an oval appears, fill the oval with your face',
    headerColor: colors.common.white,
  },
  instructions: {
    opacity: 100,
    header:
      'When an oval appears, fill the oval with your face within 7 seconds.',
    headerColor: colors.typography.vampireBlack,
  },
};

const RekogGuidelines = ({ parent }: Props) => {
  const { data: profileVerificationPlaceholder } = useFetchInitData({
    select: (data) => data.profileVerificationPlaceholder,
  });

  const backgroundStyles: ViewStyle = {
    backgroundColor:
      colors.common.white + convertBase100ToHex(metaMap[parent]['opacity']),
  };
  const headerStyles: TextStyle = {
    color: metaMap[parent]['headerColor'],
  };

  const guidelineData = useMemo(() => {
    if (!profileVerificationPlaceholder)
      return {
        tooFarWarning: {
          uri: '',
          title: '',
        },
        goodFitWarning: {
          uri: '',
          title: '',
        },
      };
    return {
      tooFarWarning: {
        uri: profileVerificationPlaceholder.livenessData.tooFarWarning.uri,
        title: profileVerificationPlaceholder.livenessData.tooFarWarning.title,
      },
      goodFitWarning: {
        uri: profileVerificationPlaceholder.livenessData.goodFitWarning.uri,
        title: profileVerificationPlaceholder.livenessData.goodFitWarning.title,
      },
    };
  }, [profileVerificationPlaceholder]);

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <StyledText style={[styles.header, headerStyles]}>
        {metaMap[parent]['header']}
      </StyledText>
      <View style={styles.guidelineRow}>
        <GuidelineItem
          colorScheme="warningRed"
          label={guidelineData.tooFarWarning.title}
          parent={parent}
          type="warning"
          uri={guidelineData.tooFarWarning.uri}
        />
        <GuidelineItem
          colorScheme="successGreen"
          label={guidelineData.goodFitWarning.title}
          parent={parent}
          type="success"
          uri={guidelineData.goodFitWarning.uri}
        />
      </View>
    </View>
  );
};

const GuidelineItem = ({
  label,
  uri,
  colorScheme,
  type,
  parent,
}: GuidelineItemProps) => {
  return (
    <View>
      <FastImage source={{ uri: uri }} style={styles.guidelineImage} />
      <View
        style={[
          styles.iconWrapper,
          { borderColor: parent == 'todos' ? borderIcon : colors.common.white },
          type === 'warning' ? styles.crossWrapper : styles.tickWrapper,
        ]}
      >
        {type === 'warning' ? (
          <CrossIcon color={colors.common.white} />
        ) : (
          <TickIcon color={colors.common.white} />
        )}
      </View>
      <View
        style={[
          styles.chipWrapper,
          { borderColor: parent == 'todos' ? borderChip : colors.common.white },
        ]}
      >
        <Chip isSelected colorScheme={colorScheme} label={label} size="sm" />
      </View>
    </View>
  );
};

export default RekogGuidelines;
