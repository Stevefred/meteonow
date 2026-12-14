
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// Même clé que celle de la page Accueil
const CLE_VILLE_ACTIVE = 'meteonow_ville_active';

const VILLE_DEFAUT = {
  nom: 'Toulon',
  pays: 'France',
  latitude: 43.12,
  longitude: 5.93,
};

// Adresse de l'API météo selon la ville
function urlMeteo(latitude, longitude) {
  return (
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,weather_code,wind_speed_10m,wind_gusts_10m,is_day' +
    '&hourly=temperature_2m,weather_code,visibility,uv_index,is_day' +
    '&daily=sunrise,sunset&timezone=auto'
  );
}

// Adresse de l'API qualité de l'air
function urlQualiteAir(latitude, longitude) {
  return (
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}` +
    '&current=european_aqi&timezone=auto'
  );
}

// Transformer les codes météo en icônes
function getWeatherIcon(code, isDay = 1) {
  if (code === 0) return isDay ? '☀️' : '🌙';
  if (code === 1) return isDay ? '🌤️' : '🌙';
  if (code === 2) return '⛅';
  if (code === 3) return '☁️';

  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 57) return '🌦️';
  if (code >= 61 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code === 85 || code === 86) return '🌨️';
  if (code >= 95 && code <= 99) return '⛈️';

  return '🌡️';
}

// Déterminer la qualité de l'air
function getQualiteAir(aqi) {
  if (aqi == null) return 'Indisponible';
  if (aqi <= 20) return 'Bonne';
  if (aqi <= 40) return 'Acceptable';
  if (aqi <= 60) return 'Modérée';
  if (aqi <= 80) return 'Mauvaise';
  if (aqi <= 100) return 'Très mauvaise';

  return 'Extrêmement mauvaise';
}

// Couleur de la qualité de l'air
function getCouleurAir(aqi) {
  if (aqi == null) return '#64748B';
  if (aqi <= 20) return '#15803D';
  if (aqi <= 40) return '#65A30D';
  if (aqi <= 60) return '#CA8A04';
  if (aqi <= 80) return '#EA580C';
  if (aqi <= 100) return '#DC2626';

  return '#7E22CE';
}

// PAGE DÉTAILS
export default function Details() {

  // Ville partagée avec Accueil
  const [ville, setVille] = useState(VILLE_DEFAUT);
  const [villePrete, setVillePrete] = useState(false);

  // Données météo
  const [meteo, setMeteo] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [qualiteAir, setQualiteAir] = useState(null);
  const [actualisation, setActualisation] = useState(0);

  // 1. Récupérer la ville à chaque ouverture de Détails
  useFocusEffect(
    useCallback(() => {
      let actif = true;

      setVillePrete(false);

      async function lireVille() {
        try {
          const texte = await AsyncStorage.getItem(
            CLE_VILLE_ACTIVE
          );

          const choix = texte
            ? JSON.parse(texte)
            : VILLE_DEFAUT;

          if (
            actif &&
            choix &&
            typeof choix.latitude === 'number' &&
            typeof choix.longitude === 'number'
          ) {
            setVille(choix);
          } else if (actif) {
            setVille(VILLE_DEFAUT);
          }

        } catch (e) {
          console.log('Erreur lecture ville :', e);

          if (actif) {
            setVille(VILLE_DEFAUT);
          }

        } finally {
          if (actif) {
            setVillePrete(true);
          }
        }
      }

      lireVille();

      return () => {
        actif = false;
      };

    }, [])
  );

  // 2. Charger les informations de la ville choisie
  useEffect(() => {
    if (!villePrete) return;

    let actif = true;

    async function recupererMeteo() {
      setChargement(true);
      setErreur(null);
      setMeteo(null);

      try {
        const response = await fetch(
          urlMeteo(ville.latitude, ville.longitude)
        );

        if (!response.ok) {
          throw new Error('Erreur API météo');
        }

        const data = await response.json();

        if (!data.current || !data.hourly || !data.daily) {
          throw new Error('Données météo manquantes');
        }

        if (actif) {
          setMeteo(data);
        }

      } catch (error) {
        console.error(error);

        if (actif) {
          setErreur('Impossible de récupérer la météo');
        }

      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    // 3. Charger la qualité de l'air
    async function recupererQualiteAir() {
      setQualiteAir(null);

      try {
        const response = await fetch(
          urlQualiteAir(ville.latitude, ville.longitude)
        );

        if (!response.ok) {
          throw new Error('Erreur API qualité de l’air');
        }

        const data = await response.json();

        if (actif) {
          setQualiteAir(
            data.current?.european_aqi ?? null
          );
        }

      } catch (error) {
        console.error(error);

        if (actif) {
          setQualiteAir(null);
        }
      }
    }

    recupererMeteo();
    recupererQualiteAir();

    return () => {
      actif = false;
    };

  }, [
    villePrete,
    ville.latitude,
    ville.longitude,
    actualisation,
  ]);

  // Écran de chargement
  if (!villePrete || chargement) {
    return (
      <View style={styles.ecranChargement}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.messageChargement}>
          Chargement de la météo...
        </Text>
      </View>
    );
  }

  // Gestion des erreurs
  if (erreur || !meteo) {
    return (
      <View style={styles.ecranChargement}>
        <Text style={styles.iconeErreur}>⚠️</Text>

        <Text style={styles.messageErreur}>
          {erreur || 'Météo indisponible'}
        </Text>

        <Pressable
          style={styles.boutonActualiser}
          onPress={() => setActualisation(n => n + 1)}
        >
          <Text style={styles.texteActualiser}>
            Réessayer
          </Text>
        </Pressable>
      </View>
    );
  }

  // 4. Trouver les informations de l'heure actuelle
  const heureActuelle = meteo.current.time.slice(0, 13);

  const indexHeure = meteo.hourly.time.findIndex(
    h => h.startsWith(heureActuelle)
  );

  const indiceUV = indexHeure >= 0
    ? meteo.hourly.uv_index[indexHeure]
    : null;

  const visibilite = indexHeure >= 0
    ? meteo.hourly.visibility[indexHeure]
    : null;

  // 5. Construire les prévisions horaires
  const previsions = [
    {
      id: 'maintenant',
      heure: 'Maintenant',
      icone: getWeatherIcon(
        meteo.current.weather_code,
        meteo.current.is_day
      ),
      temperature: Math.round(
        meteo.current.temperature_2m
      ),
    },

    ...meteo.hourly.time
      .map((heure, index) => ({
        id: heure,
        heure: heure.slice(11, 16),

        icone: getWeatherIcon(
          meteo.hourly.weather_code[index],
          meteo.hourly.is_day[index]
        ),

        temperature: Math.round(
          meteo.hourly.temperature_2m[index]
        ),

        dateComplete: heure,
      }))
      .filter(
        item => item.dateComplete > meteo.current.time
      )
      .slice(0, 7),
  ];

  // INTERFACE
  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.titre}>
        Détails météo
      </Text>

      {/* Ville synchronisée */}
      <Text style={styles.ville}>
        {ville.nom}
        {ville.pays ? `, ${ville.pays}` : ''}
      </Text>

      {/* Actualiser */}
      <Pressable
        style={styles.boutonActualiser}
        onPress={() => setActualisation(n => n + 1)}
      >
        <Text style={styles.texteActualiser}>
          🔄 Actualiser
        </Text>
      </Pressable>

      <Text style={styles.derniereMaj}>
        Dernière mise à jour :{' '}
        {meteo.current.time.slice(11, 16)}
      </Text>

      {/* Température actuelle */}
      <Text style={styles.temperature}>
        {getWeatherIcon(
          meteo.current.weather_code,
          meteo.current.is_day
        )}{' '}
        {Math.round(meteo.current.temperature_2m)}°C
      </Text>

      <Text style={styles.ressenti}>
        Ressenti{' '}
        {Math.round(meteo.current.apparent_temperature)}°C
      </Text>

      {/* Humidité, pression et UV */}
      <View style={styles.cartes}>

        <View style={styles.carte}>
          <Text style={styles.icone}>💧</Text>
          <Text style={styles.label}>Humidité</Text>

          <Text style={styles.valeur}>
            {meteo.current.relative_humidity_2m} %
          </Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>🧭</Text>
          <Text style={styles.label}>Pression</Text>

          <Text style={styles.valeur}>
            {Math.round(meteo.current.surface_pressure)}
          </Text>

          <Text style={styles.unite}>hPa</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>☀️</Text>
          <Text style={styles.label}>Indice UV</Text>

          <Text style={styles.valeur}>
            {indiceUV ?? 'N/D'}
          </Text>

          <Text style={styles.unite}>
            {indiceUV == null ? 'Indisponible' :
              indiceUV < 3 ? 'Faible' :
              indiceUV < 6 ? 'Modéré' :
              indiceUV < 8 ? 'Élevé' :
              indiceUV < 11 ? 'Très élevé' :
              'Extrême'}
          </Text>
        </View>

      </View>

      {/* Qualité de l'air */}
      <View style={styles.section}>
        <View style={styles.ligneAir}>

          <Text style={styles.iconeAir}>🌿</Text>

          <View>
            <Text style={styles.label}>
              Qualité de l'air
            </Text>

            <Text
              style={[
                styles.qualite,
                { color: getCouleurAir(qualiteAir) },
              ]}
            >
              {getQualiteAir(qualiteAir)}
            </Text>

            <Text style={styles.unite}>
              AQI : {qualiteAir ?? 'N/D'}
            </Text>
          </View>

        </View>
      </View>

      {/* Lever et coucher du soleil */}
      <View style={styles.section}>

        <Text style={styles.titreSection}>
          Lever / coucher du soleil
        </Text>

        <View style={styles.ligneSoleil}>

          <View style={styles.soleil}>
            <Text style={styles.icone}>🌅</Text>

            <Text style={styles.valeur}>
              {meteo.daily.sunrise[0].slice(11, 16)}
            </Text>

            <Text style={styles.label}>Lever</Text>
          </View>

          <View style={styles.soleil}>
            <Text style={styles.icone}>🌇</Text>

            <Text style={styles.valeur}>
              {meteo.daily.sunset[0].slice(11, 16)}
            </Text>

            <Text style={styles.label}>Coucher</Text>
          </View>

        </View>
      </View>

      {/* Vent, rafales et visibilité */}
      <View style={styles.cartes}>

        <View style={styles.carte}>
          <Text style={styles.icone}>💨</Text>
          <Text style={styles.label}>Vent</Text>

          <Text style={styles.valeur}>
            {meteo.current.wind_speed_10m}
          </Text>

          <Text style={styles.unite}>km/h</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>🌬️</Text>
          <Text style={styles.label}>Rafales</Text>

          <Text style={styles.valeur}>
            {meteo.current.wind_gusts_10m}
          </Text>

          <Text style={styles.unite}>km/h</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>👁️</Text>
          <Text style={styles.label}>Visibilité</Text>

          <Text style={styles.valeur}>
            {visibilite != null
              ? (visibilite / 1000).toFixed(1)
              : 'N/D'}
          </Text>

          <Text style={styles.unite}>km</Text>
        </View>

      </View>

      {/* Prévisions horaires */}
      <View style={styles.section}>

        <Text style={styles.titreSection}>
          Prévisions horaires
        </Text>

        <FlatList
          data={previsions}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.carteHoraire}>

              <Text style={styles.heure}>
                {item.heure}
              </Text>

              <Text style={styles.icone}>
                {item.icone}
              </Text>

              <Text style={styles.valeur}>
                {item.temperature}°C
              </Text>

            </View>
          )}
        />

      </View>

    </ScrollView>
  );
}

// STYLES
const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    backgroundColor: '#DCEBFF',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 110,
  },

  titre: {
    fontSize: 24,
    fontWeight: 'bold',
  },

  ville: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },

  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    marginTop: 20,
  },

  ressenti: {
    fontSize: 16,
    color: '#475569',
  },

  cartes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 450,
    gap: 10,
    marginTop: 25,
  },

  carte: {
    flex: 1,
    backgroundColor: '#F5F9FF',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
  },

  icone: {
    fontSize: 25,
    marginBottom: 8,
  },

  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 5,
  },

  valeur: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#15243C',
  },

  unite: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
  },

  section: {
    backgroundColor: '#F5F9FF',
    borderRadius: 15,
    padding: 15,
    width: '100%',
    maxWidth: 450,
    marginTop: 12,
  },

  ligneAir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  iconeAir: {
    fontSize: 28,
  },

  qualite: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#15803D',
  },

  titreSection: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#15243C',
    marginBottom: 10,
  },

  ligneSoleil: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  soleil: {
    alignItems: 'center',
    flex: 1,
  },

  carteHoraire: {
    backgroundColor: '#E5EEFC',
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    width: 90,
    alignItems: 'center',
    gap: 8,
  },

  heure: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: 'bold',
  },

  boutonActualiser: {
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
  },

  texteActualiser: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  derniereMaj: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 8,
  },

  ecranChargement: {
    flex: 1,
    backgroundColor: '#DCEBFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  messageChargement: {
    fontSize: 16,
    color: '#475569',
    marginTop: 15,
  },

  iconeErreur: {
    fontSize: 45,
    marginBottom: 15,
  },

  messageErreur: {
    fontSize: 16,
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 15,
  },
});
