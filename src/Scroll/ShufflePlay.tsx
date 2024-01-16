/* eslint-disable react-native/no-color-literals */
import { View, Text, StyleSheet, TouchableWithoutFeedback } from 'react-native';

export const BUTTON_HEIGHT = 48;
export const BUTTON_WIDTH = 200;

export default () => (
  <TouchableWithoutFeedback>
    <View style={styles.button}>
      <Text style={styles.label}>SHUFFLE PLAY</Text>
    </View>
  </TouchableWithoutFeedback>
);

const styles = StyleSheet.create({
  button: {
    alignSelf: 'center',
    backgroundColor: '#1ed760',
    borderRadius: 32,
    height: BUTTON_HEIGHT,
    justifyContent: 'center',
    width: BUTTON_WIDTH,
  },
  label: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
