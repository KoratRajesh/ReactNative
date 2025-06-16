'use strict';

import { Component } from 'react';
import { View, Dimensions } from 'react-native';

export default class InViewPort extends Component {
  constructor(props) {
    super(props);
    this.state = { rectTop: 0, rectBottom: 0 };
  }

  componentDidMount() {
    const { disabled } = this.props;
    if (!disabled) {
      this.startWatching();
    }
  }

  componentWillUnmount() {
    this.stopWatching();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.disabled) {
      this.stopWatching();
    } else {
      this.lastValue = null;
      this.startWatching();
    }
  }

  startWatching() {
    const { delay } = this.props;
    if (this.interval) {
      return;
    }
    this.interval = setInterval(() => {
      if (!this.myview) {
        return;
      }
      this.myview.measure((x, y, width, height, pageX, pageY) => {
        this.setState({
          rectTop: pageY,
          rectBottom: pageY + height,
          rectWidth: pageX + width,
        });
      });
      this.isInViewPort();
    }, delay || 100);
  }

  stopWatching() {
    this.interval = clearInterval(this.interval);
  }

  isInViewPort() {
    const { rectBottom, rectTop, rectWidth } = this.state;
    const { onChange } = this.props;
    const window = Dimensions.get('window');
    const isVisible =
      rectBottom != 0 &&
      rectTop >= 0 &&
      rectBottom <= window.height &&
      rectWidth > 0 &&
      rectWidth <= window.width;
    if (this.lastValue !== isVisible) {
      this.lastValue = isVisible;
      onChange(isVisible);
    }
  }

  render() {
    const { children } = this.props;
    return (
      <View
        ref={(component) => {
          this.myview = component;
        }}
        collapsable={false}
        {...this.props}
      >
        {children}
      </View>
    );
  }
}
