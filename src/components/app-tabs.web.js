
import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
} from 'expo-router/ui';

import {
  Pressable,
  StyleSheet,
  Text
} from 'react-native';

// Navigation commune MeteoNow
export default function AppTabs() {
  return (
    <Tabs>

      {/* Affiche la page sélectionnée */}
      <TabSlot style={{ flex: 1 }} />

      {/* Barre de navigation en bas */}
      <TabList style={styles.barreNavigation}>

        {/* Accueil - Steve */}
        <TabTrigger name="accueil" href="/" asChild>
          <TabButton icone="⌂">
            Accueil
          </TabButton>
        </TabTrigger>

        {/* Détails - Obiang-Ndong */}
        <TabTrigger name="details" href="/details" asChild>
          <TabButton icone="▥">
            Détails
          </TabButton>
        </TabTrigger>

        {/* Conseils IA - Abde */}
        <TabTrigger name="conseils" href="/conseils" asChild>
          <TabButton icone="✦">
            Conseils IA
          </TabButton>
        </TabTrigger>

      </TabList>

    </Tabs>
  );
}

// Composant réutilisable pour les boutons du menu
export function TabButton({
  children,
  icone,
  isFocused,
  ...props
}) {
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.bouton,
        isFocused && styles.boutonActif,
        pressed && styles.boutonAppuye,
      ]}
    >
      <Text
        style={[
          styles.icone,
          isFocused && styles.texteActif,
        ]}
      >
        {icone}
      </Text>

      <Text
        style={[
          styles.texteBouton,
          isFocused && styles.texteActif,
        ]}
      >
        {children}
      </Text>

    </Pressable>
  );
}

// Styles de la navigation
const styles = StyleSheet.create({

  barreNavigation: {
    width: '96%',
    maxWidth: 700,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#D5E4F8',
  },

  bouton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 16,
  },

  boutonActif: {
    backgroundColor: '#D8E9FF',
  },

  boutonAppuye: {
    opacity: 0.7,
  },

  icone: {
    fontSize: 23,
    color: '#7890AE',
    marginBottom: 3,
  },

  texteBouton: {
    fontSize: 12,
    color: '#7890AE',
    fontWeight: '500',
    textAlign: 'center',
  },

  texteActif: {
    color: '#174A8B',
    fontWeight: 'bold',
  },

});
