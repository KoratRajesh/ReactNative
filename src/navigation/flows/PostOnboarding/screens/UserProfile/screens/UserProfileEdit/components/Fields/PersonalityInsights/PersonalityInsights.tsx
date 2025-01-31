import { forwardRef, useImperativeHandle } from 'react';
import { FieldRef } from '../types';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';

const PersonalityInsightsField = forwardRef<FieldRef, Props>(
  ({ addNewInsite }, ref) => {
    const openSheet = () => {
      addNewInsite();
    };
    useImperativeHandle(ref, () => ({ onAddField: openSheet }));

    return (
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <View style={styles.header}>
            <StyledText style={styles.headingText} variant="h3">
              My personality
            </StyledText>
            <StyledText style={styles.headingText} variant="b2-m">
              Added 1/10
            </StyledText>
          </View>
          <StyledText style={styles.subtitleText} variant="b2-m">
            Show a glimpse of your personality on your profile
          </StyledText>
        </View>
        <View style={styles.bodyView}>
          <View style={styles.buttonWrap}>
            <StyledText>Add Button here</StyledText>
          </View>
          <StyledText>Cards crousal</StyledText>
        </View>
      </View>
    );
  }
);

export default PersonalityInsightsField;
