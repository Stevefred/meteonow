
import { Link } from 'expo-router';

import {
  openBrowserAsync,
  WebBrowserPresentationStyle,
} from 'expo-web-browser';

// Composant permettant d'ouvrir un lien externe
export function ExternalLink({ href, ...rest }) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {

        // Sur téléphone, ouvrir le navigateur intégré
        if (process.env.EXPO_OS !== 'web') {
          event.preventDefault();

          await openBrowserAsync(href, {
            presentationStyle:
              WebBrowserPresentationStyle.AUTOMATIC,
          });
        }

      }}
    />
  );
}
