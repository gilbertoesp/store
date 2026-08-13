process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000';

jest.mock('react-native-safe-area-context', () => {
  const mock = require('react-native-safe-area-context/jest/mock');
  return { __esModule: true, ...mock.default };
});

jest.mock('react-native-screens', () => {
  const React = require('react');
  const { View } = require('react-native');
  const renderChildren = (props: {
    children?: React.ReactNode;
    [key: string]: unknown;
  }) => {
    const { children, ...rest } = props;
    return React.createElement(View, rest as never, children);
  };

  return {
    __esModule: true,
    compatibilityFlags: {},
    enableScreens: jest.fn(),
    screensEnabled: () => false,
    isSearchBarAvailableForCurrentPlatform: () => false,
    ScreenStack: renderChildren,
    ScreenStackItem: renderChildren,
    ScreenFooter: renderChildren,
    ScreenStackHeaderConfig: () => null,
    ScreenStackHeaderBackButtonImage: () => null,
    ScreenStackHeaderCenterView: renderChildren,
    ScreenStackHeaderLeftView: renderChildren,
    ScreenStackHeaderRightView: renderChildren,
    ScreenStackHeaderContentView: renderChildren,
    ScreenStackHeaderSearchBarView: renderChildren,
    SearchBar: () => null,
  };
});
