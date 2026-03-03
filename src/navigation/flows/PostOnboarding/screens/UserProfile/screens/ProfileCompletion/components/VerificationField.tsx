import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { StyledText } from '@components';
import { useEffect } from 'react';
import { RenderedComponentProps } from '../types';

const VerificationField = ({
  onValueChange,
  userData,
}: RenderedComponentProps) => {
  const verificationState = userData?.verificationState;
  const isVerified = verificationState === 'VERIFIED';

  useEffect(() => {
    onValueChange(isVerified);
  }, [isVerified, onValueChange]);

  return (
    <View style={styles.wrap}>
      <FieldHeader field="verification" />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <StyledText variant="h3">
          {isVerified ? 'You are verified!' : 'Get verified to stand out'}
        </StyledText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default VerificationField;
