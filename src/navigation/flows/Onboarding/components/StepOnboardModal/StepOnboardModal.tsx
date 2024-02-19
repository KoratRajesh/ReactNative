import { View, Pressable } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import {
  BaseButton,
  DashedLine,
  Divider,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Fragment } from 'react';
const DIVIDER_COLOR = colors.dividerBlue;
export type Props = {
  onClose: () => void;
  uri: string;
};
const steps = [
  {
    name: 'Profile Details',
    isCompleted: false,
  },
  {
    name: 'Dating Preferences',
    isCompleted: true,
  },
  {
    name: 'Meme Preferences',
    isCompleted: true,
  },
];
const StepOnboardModal = ({ onClose, uri }: Props) => {
  const renderSteps = steps.map((step, index) => {
    return (
      <Fragment key={step.name}>
        <View style={styles.step}>
          <View
            style={[
              styles.tickWrapper,
              step.isCompleted ? styles.completedStyles : null,
            ]}
          >
            <Show when={step.isCompleted}>
              <TickIcon color={colors.white} size={dimensions[4]} />
            </Show>
          </View>
          <StyledText>{step.name}</StyledText>
        </View>
        <Show when={index !== steps.length - 1}>
          <View style={{ left: 10 }}>
            <DottedLine />
          </View>
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <View style={styles.profilePicWrapper}>
          <FastImage source={{ uri }} style={styles.profilePic} />
          <StyledText style={styles.text} variant="b2-m">
            signed in via: rdewanshi@gmail.com
          </StyledText>
        </View>
        <Divider color={DIVIDER_COLOR} />
        <View style={styles.stepsWrapper}>
          <StyledText style={styles.text}>
            Complete all the steps to continue using schmooze
          </StyledText>
          <View style={styles.stepsCard}>{renderSteps}</View>
        </View>
        <BaseButton label="Ok, got it" onPress={onClose} />
      </View>
    </View>
  );
};

export default StepOnboardModal;

const DottedLine = () => {
  return (
    <View style={styles.dottedLine}>
      <DashedLine
        axis="vertical"
        dashColor={colors.dividerColor}
        dashGap={2}
        dashLength={5}
        dashStyle={{
          borderRadius: 1.2,
        }}
        style={{
          flex: 1,
        }}
      />
    </View>
  );
};
