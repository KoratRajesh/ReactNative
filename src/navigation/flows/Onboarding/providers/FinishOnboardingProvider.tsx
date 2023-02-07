import { createContext, ReactNode, useContext } from 'react';

const FinishOnboardingContext = createContext<(() => void) | null>(null);

interface Props {
  children: ReactNode;
  handler: () => void;
}

const FinishOnboardingProvider = ({ children, handler }: Props) => {
  return (
    <FinishOnboardingContext.Provider value={handler}>
      {children}
    </FinishOnboardingContext.Provider>
  );
};

const useFinishOnboardingHandler = () => {
  const handler = useContext(FinishOnboardingContext);
  if (!handler) {
    throw new Error(
      'useFinishOnboardingHandler hook must be used within FinishOnboardingProvider'
    );
  }

  return handler;
};

export default FinishOnboardingProvider;
export { useFinishOnboardingHandler };
