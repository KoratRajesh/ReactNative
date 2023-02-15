import { Portal } from '@gorhom/portal';
import { Show } from '@schmoozedating/oasis';

import { Props } from './types';

const KeyboardAccessoryView = ({ isVisible = false, children }: Props) => {
  return (
    <Show when={isVisible}>
      <Portal hostName="KeyboardAccessoryViewPortalHost">{children}</Portal>
    </Show>
  );
};

export default KeyboardAccessoryView;
