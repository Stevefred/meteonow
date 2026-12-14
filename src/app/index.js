
import { useEffect, useState } from 'react';

import {
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

// Ville de départ
const VILLE_DEFAUT = {
  nom: 'Toulon',
  pays: 'France',
  latitude: 43.12,
  longitude: 5.93,
};

// Clés pour enregistrer les villes
const CLE_FAVORI = 'meteonow_favori';
const CLE_VILLE_ACTIVE = 'meteonow_ville_active';

// Construire l'URL de l'API selon la ville
function creerAPI(latitude, longitude) {
  return (
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    '&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise' +
    '&timezone=auto&forecast_days=5'
  );
}

// Transformer les codes météo en icônes
function infosCiel(code, nuit = false) {
  if (code === 0) {
    return {
      icone: nuit ? '🌙' : '☀️',
      texte: 'Ciel dégagé',
    };
  }

  if (code === 1 || code === 2) {
    return {
      icone: nuit ? '☁️' : '🌤️',
      texte: 'Peu nuageux',
    };
  }

  if (code === 3) {
    return { icone: '☁️', texte: 'Ciel couvert' };
  }

  if (code === 45 || code === 48) {
    return { icone: '🌫️', texte: 'Brouillard' };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return { icone: '🌦️', texte: 'Bruine' };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { icone: '🌧️', texte: 'Pluie' };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { icone: '🌨️', texte: 'Neige' };
  }

  if ([95, 96, 99].includes(code)) {
    return { icone: '⛈️', texte: 'Orage' };
  }

  return { icone: '🌥️', texte: 'Météo variable' };
}

// Vérifier les coordonnées d'une ville
function villeValide(ville) {
  return (
    ville &&
    typeof ville.nom === 'string' &&
    typeof ville.latitude === 'number' &&
    typeof ville.longitude === 'number'
  );
}

// PAGE D'ACCUEIL
export default function HomeScreen() {

  // Ville sélectionnée
  const [ville, setVille] = useState(VILLE_DEFAUT);

  // Données météorologiques
  const [meteo, setMeteo] = useState(null);
  const [previsions, setPrevisions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Recherche de ville
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState([]);
  const [message, setMessage] = useState('');
  const [rechercheEnCours, setRechercheEnCours] = useState(false);

  // Favori et initialisation
  const [favori, setFavori] = useState(null);
  const [pret, setPret] = useState(false);

  // 1. Lire les villes enregistrées à l'ouverture
  useEffect(() => {
    let actif = true;

    async function chargerVilles() {
      try {
        const valeurs = await Promise.all([
          AsyncStorage.getItem(CLE_VILLE_ACTIVE),
          AsyncStorage.getItem(CLE_FAVORI),
        ]);

        const villeEnregistree = valeurs[0]
          ? JSON.parse(valeurs[0])
          : null;

        const favoriEnregistre = valeurs[1]
          ? JSON.parse(valeurs[1])
          : null;

        if (!actif) return;

        if (villeValide(favoriEnregistre)) {
          setFavori(favoriEnregistre);
        }

        if (villeValide(villeEnregistree)) {
          setVille(villeEnregistree);
        } else if (villeValide(favoriEnregistre)) {
          setVille(favoriEnregistre);
        }

      } catch (e) {
        console.log('Erreur lecture des villes :', e);
      } finally {
        if (actif) {
          setPret(true);
        }
      }
    }

    chargerVilles();

    return () => {
      actif = false;
    };
  }, []);

  // 2. Charger la météo de la ville sélectionnée
  useEffect(() => {
    if (!pret) return;

    let actif = true;

    async function chargerMeteo() {
      setChargement(true);
      setErreur('');
      setMeteo(null);
      setPrevisions([]);

      try {
        const reponse = await fetch(
          creerAPI(ville.latitude, ville.longitude)
        );

        if (!reponse.ok) {
          throw new Error('Erreur API météo');
        }

        const data = await reponse.json();

        if (!data.current || !data.daily || !data.daily.time) {
          throw new Error('Données météo manquantes');
        }

        // Construire les prévisions sur 5 jours
        const jours = data.daily.time.map((date, i) => ({
          date: date,
          code: data.daily.weather_code[i],
          max: data.daily.temperature_2m_max[i],
          min: data.daily.temperature_2m_min[i],
          pluie: data.daily.precipitation_probability_max[i],
          lever: data.daily.sunrise[i],
        }));

        if (actif) {
          setMeteo(data.current);
          setPrevisions(jours);
        }

      } catch (e) {
        console.log('Erreur météo :', e);

        if (actif) {
          setErreur('Météo indisponible.');
        }

      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerMeteo();

    return () => {
      actif = false;
    };

  }, [pret, ville.latitude, ville.longitude]);

  // 3. Rechercher une nouvelle ville
  async function chercherVille() {
    const texte = recherche.trim();

    if (texte.length < 2) {
      setMessage('Entre au moins deux lettres.');
      return;
    }

    Keyboard.dismiss();

    setRechercheEnCours(true);
    setResultats([]);
    setMessage('');

    try {
      const url =
        'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(texte) +
        '&count=5&language=fr';

      const reponse = await fetch(url);

      if (!reponse.ok) {
        throw new Error('Erreur de recherche');
      }

      const data = await reponse.json();

      if (!data.results || data.results.length === 0) {
        setMessage('Aucune ville trouvée.');
      } else {
        setResultats(data.results);
      }

    } catch (e) {
      console.log('Erreur recherche :', e);
      setMessage('Recherche indisponible.');

    } finally {
      setRechercheEnCours(false);
    }
  }

  // 4. Sélectionner la ville dans les résultats
  async function choisirVille(resultat) {
    const nouvelleVille = {
      nom: resultat.name,
      pays: resultat.country || '',
      latitude: resultat.latitude,
      longitude: resultat.longitude,
    };

    setVille(nouvelleVille);
    setRecherche('');
    setResultats([]);
    setMessage('');

    Keyboard.dismiss();

    // Sauvegarder la ville pour les autres pages
    try {
      await AsyncStorage.setItem(
        CLE_VILLE_ACTIVE,
        JSON.stringify(nouvelleVille)
      );
    } catch (e) {
      console.log('Erreur sauvegarde ville :', e);
    }
  }

  // 5. Ajouter ou retirer la ville favorite
  async function changerFavori() {
    const dejaFavori =
      favori &&
      favori.latitude === ville.latitude &&
      favori.longitude === ville.longitude;

    try {
      if (dejaFavori) {
        await AsyncStorage.removeItem(CLE_FAVORI);
        setFavori(null);
      } else {
        await AsyncStorage.setItem(
          CLE_FAVORI,
          JSON.stringify(ville)
        );

        setFavori(ville);
      }

    } catch (e) {
      console.log('Erreur favori :', e);
      setMessage('Impossible de sauvegarder le favori.');
    }
  }

  // Informations actuelles du ciel
  const ciel = meteo
    ? infosCiel(meteo.weather_code, meteo.is_day === 0)
    : null;

  // Prévisions du jour
  const aujourdHui = previsions[0];

  // Vérifier si la ville est favorite
  const estFavori =
    favori &&
    favori.latitude === ville.latitude &&
    favori.longitude === ville.longitude;

  // INTERFACE
  return (
    <View style={styles.page}>

      <FlatList
        data={previsions}
        keyExtractor={(item) => item.date}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets={true}
        contentContainerStyle={styles.contenu}

        ListHeaderComponent={
          <View style={styles.entete}>

            {/* Titre */}
            <Text style={styles.titre}>
              MeteoNow
            </Text>

            {/* Ville et favori */}
            <View style={styles.ligneVille}>

              <Text style={styles.ville}>
                📍 {ville.nom}
                {ville.pays ? `, ${ville.pays}` : ''}
              </Text>

              <Pressable
                onPress={changerFavori}
                accessibilityLabel="Enregistrer comme favori"
              >
                <Text style={styles.etoile}>
                  {estFavori ? '★' : '☆'}
                </Text>
              </Pressable>

            </View>

            {/* RECHERCHE SOUS LA VILLE */}
            <View style={styles.zoneRecherche}>

              <TextInput
                style={styles.champ}
                placeholder="Rechercher une ville..."
                placeholderTextColor="#7790B2"
                value={recherche}
                onChangeText={setRecherche}
                onSubmitEditing={chercherVille}
                returnKeyType="search"
                autoCorrect={false}
              />

              <Pressable
                style={styles.bouton}
                onPress={chercherVille}
                disabled={rechercheEnCours}
              >
                <Text style={styles.texteBouton}>
                  {rechercheEnCours ? '...' : 'OK'}
                </Text>
              </Pressable>

            </View>

            {/* Messages de recherche */}
            {message !== '' && (
              <Text style={styles.message}>
                {message}
              </Text>
            )}

            {/* Résultats de recherche */}
            {resultats.map((r) => (
              <Pressable
                key={String(r.id)}
                style={styles.resultat}
                onPress={() => choisirVille(r)}
              >
                <Text style={styles.resultatTexte}>
                  📍 {r.name}
                  {r.admin1 ? ` — ${r.admin1}` : ''}
                  {r.country ? `, ${r.country}` : ''}
                </Text>
              </Pressable>
            ))}

            {/* Icône et température */}
            <View style={styles.ligneCiel}>

              <Text style={styles.iconeCiel}>
                {ciel ? ciel.icone : '🌤️'}
              </Text>

              <Text style={styles.temperature}>
                {meteo
                  ? `${Math.round(meteo.temperature_2m)}°C`
                  : chargement ? '...' : '--°C'}
              </Text>

            </View>

            {/* Description météo */}
            <Text style={styles.description}>
              {meteo
                ? `${ciel.texte} · Ressenti ${Math.round(meteo.apparent_temperature)}°C`
                : erreur || 'Chargement de la météo...'}
            </Text>

            {/* Températures maximale et minimale */}
            {aujourdHui && (
              <Text style={styles.maximum}>
                ↑ {Math.round(aujourdHui.max)}°C
                {'   '}
                ↓ {Math.round(aujourdHui.min)}°C
              </Text>
            )}

            {/* Informations météo */}
            <View style={styles.grille}>

              <View style={styles.carte}>
                <Text style={styles.labelCarte}>
                  💧 Pluie max.
                </Text>

                <Text style={styles.valeurCarte}>
                  {aujourdHui && aujourdHui.pluie != null
                    ? `${aujourdHui.pluie}%`
                    : '--'}
                </Text>
              </View>

              <View style={styles.carte}>
                <Text style={styles.labelCarte}>
                  💨 Vent
                </Text>

                <Text style={styles.valeurCarte}>
                  {meteo
                    ? `${meteo.wind_speed_10m} km/h`
                    : '--'}
                </Text>
              </View>

              <View style={styles.carte}>
                <Text style={styles.labelCarte}>
                  💧 Humidité
                </Text>

                <Text style={styles.valeurCarte}>
                  {meteo
                    ? `${meteo.relative_humidity_2m}%`
                    : '--'}
                </Text>
              </View>

              <View style={styles.carte}>
                <Text style={styles.labelCarte}>
                  🌅 Lever
                </Text>

                <Text style={styles.valeurCarte}>
                  {aujourdHui?.lever
                    ? aujourdHui.lever.split('T')[1].slice(0, 5)
                    : '--'}
                </Text>
              </View>

            </View>

            <Text style={styles.titreListe}>
              Prévisions sur 5 jours
            </Text>

          </View>
        }

        // Affichage de chaque journée
        renderItem={({ item }) => (
          <View style={styles.ligneJour}>

            <Text style={styles.dateJour}>
              {item.date.slice(8, 10)}/
              {item.date.slice(5, 7)}
            </Text>

            <Text style={styles.iconeJour}>
              {infosCiel(item.code).icone}
            </Text>

            <Text style={styles.tempJour}>
              {Math.round(item.max)}° /
              {' '}{Math.round(item.min)}°
            </Text>

          </View>
        )}

        ListEmptyComponent={
          <Text style={styles.description}>
            {erreur || 'Chargement des prévisions...'}
          </Text>
        }

        ListFooterComponent={
          <Text style={styles.mention}>
            Données météorologiques : Open-Meteo
          </Text>
        }
      />

    </View>
  );
}

// STYLES
const styles = StyleSheet.create({

  page: {
    flex: 1,
    backgroundColor: '#D8E9FF',
  },

  contenu: {
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 100,
  },

  entete: {
    width: '100%',
    maxWidth: 450,
    alignSelf: 'center',
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#174A8B',
    textAlign: 'center',
  },

  ligneVille: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 15,
  },

  ville: {
    fontSize: 20,
    color: '#174A8B',
    textAlign: 'center',
    flexShrink: 1,
  },

  etoile: {
    fontSize: 30,
    color: '#D39C1B',
  },

  zoneRecherche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    width: '100%',
  },

  champ: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    color: '#174A8B',
    fontSize: 16,
  },

  bouton: {
    backgroundColor: '#174A8B',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 13,
    justifyContent: 'center',
  },

  texteBouton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  message: {
    color: '#B04848',
    textAlign: 'center',
    marginTop: 8,
  },

  resultat: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 13,
    marginTop: 6,
  },

  resultatTexte: {
    color: '#174A8B',
    fontSize: 15,
  },

  ligneCiel: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
  },

  iconeCiel: {
    fontSize: 48,
  },

  temperature: {
    fontSize: 52,
    color: '#174A8B',
  },

  description: {
    fontSize: 16,
    color: '#174A8B',
    textAlign: 'center',
    marginTop: 8,
  },

  maximum: {
    fontSize: 15,
    color: '#45699D',
    textAlign: 'center',
    marginTop: 10,
  },

  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 24,
    justifyContent: 'space-between',
  },

  carte: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  labelCarte: {
    fontSize: 14,
    color: '#45699D',
    textAlign: 'center',
  },

  valeurCarte: {
    fontSize: 17,
    color: '#174A8B',
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },

  titreListe: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#174A8B',
    marginTop: 26,
    marginBottom: 12,
  },

  ligneJour: {
    width: '100%',
    maxWidth: 450,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },

  dateJour: {
    fontSize: 16,
    color: '#174A8B',
  },

  iconeJour: {
    fontSize: 24,
  },

  tempJour: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#174A8B',
  },

  mention: {
    textAlign: 'center',
    color: '#45699D',
    fontSize: 11,
    marginTop: 18,
  },

});
