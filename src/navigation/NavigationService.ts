import { NavigationContainerRefWithCurrent } from '@react-navigation/native';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let navigationRef: NavigationContainerRefWithCurrent<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const setNavigationRef = (
  //eslint-disable-next-line  @typescript-eslint/no-explicit-any
  ref: NavigationContainerRefWithCurrent<any>
) => {
  navigationRef = ref;
};

//eslint-disable-next-line @typescript-eslint/no-explicit-any
export const navigate = async (routeName: string, params?: any) => {
  if (navigationRef?.isReady()) {
    navigationRef.navigate(routeName, params);
  } else {
    console.log('>>Navigation not ready');
  }
};

export const getNavigationRef = () => navigationRef;
