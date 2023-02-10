import { createContext, ReactNode, useContext } from 'react';

const StartOnboardingContext = createContext<(() => void) | null>(null);

interface Props {
  children: ReactNode;
  handler: () => void;
}

const StartOnboardingProvider = ({ children, handler }: Props) => {
  return (
    <StartOnboardingContext.Provider value={handler}>
      {children}
    </StartOnboardingContext.Provider>
  );
};

const useStartOnboardingHandler = () => {
  const handler = useContext(StartOnboardingContext);
  if (!handler) {
    throw new Error(
      'useStartOnboardingHandler hook must be used within StartOnboardingProvider'
    );
  }

  return handler;
};

export default StartOnboardingProvider;
export { useStartOnboardingHandler };
