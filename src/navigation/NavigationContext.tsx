import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define available views in the application
export type ViewType = 'dashboard' | 'analysis' | 'mixing' | 'settings' | 'musicChat';

export interface ViewParams {
  [key: string]: unknown;
}

export interface NavigationState {
  currentView: ViewType;
  viewParams: ViewParams;
  history: ViewType[];
  isTransitioning: boolean;
}

export interface NavigationContextType {
  state: NavigationState;
  navigate: (view: ViewType, params?: ViewParams) => void;
  goBack: () => void;
  canGoBack: boolean;
  replace: (view: ViewType, params?: ViewParams) => void;
  reset: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};

interface NavigationProviderProps {
  children: ReactNode;
  initialView?: ViewType;
}

export const NavigationProvider: React.FC<NavigationProviderProps> = ({
  children,
  initialView = 'dashboard'
}) => {
  const [state, setState] = useState<NavigationState>({
    currentView: initialView,
    viewParams: {},
    history: [initialView],
    isTransitioning: false
  });

  const navigate = (view: ViewType, params: ViewParams = {}) => {
    setState(prevState => ({
      ...prevState,
      isTransitioning: true
    }));

    // Small delay for transition animation
    setTimeout(() => {
      setState(prevState => ({
        currentView: view,
        viewParams: params,
        history: [...prevState.history, view],
        isTransitioning: false
      }));
    }, 150);
  };

  const replace = (view: ViewType, params: ViewParams = {}) => {
    setState(prevState => ({
      ...prevState,
      currentView: view,
      viewParams: params,
      isTransitioning: false
    }));
  };

  const goBack = () => {
    if (state.history.length > 1) {
      setState(prevState => ({
        ...prevState,
        isTransitioning: true
      }));

      setTimeout(() => {
        const newHistory = [...state.history];
        newHistory.pop();
        const previousView = newHistory[newHistory.length - 1];

        setState(prevState => ({
          ...prevState,
          currentView: previousView,
          viewParams: {},
          history: newHistory,
          isTransitioning: false
        }));
      }, 150);
    }
  };

  const reset = () => {
    setState({
      currentView: 'dashboard',
      viewParams: {},
      history: ['dashboard'],
      isTransitioning: false
    });
  };

  const canGoBack = state.history.length > 1;

  const contextValue: NavigationContextType = {
    state,
    navigate,
    goBack,
    canGoBack,
    replace,
    reset
  };

  return (
    <NavigationContext.Provider value={contextValue}>
      {children}
    </NavigationContext.Provider>
  );
};