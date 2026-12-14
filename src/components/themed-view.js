
import { View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function ThemedView({
  style,
  lightColor,
  darkColor,
  type,
  ...otherProps
}) {
  const theme = useTheme();

  const backgroundColor =
    type && theme[type]
      ? theme[type]
      : theme.background;

  return (
    <View
      style={[
        { backgroundColor },
        style,
      ]}
      {...otherProps}
    />
  );
}
