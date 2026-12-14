
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { demanderConseils } from '../utils/ia';

// Même clé que dans Accueil et Détails
const CLE_VILLE_ACTIVE = 'meteonow_ville_active';

const VILLE_DEFAUT = {
  nom: 'Toulon',
  pays: 'France',
  latitude: 43.12,
  longitude: 5.93,
};

const SEUIL_PLUIE = 50;
const SEUIL_VENT = 30;

// Adresse de l'API Open-Meteo
function creerAPI(latitude, longitude) {
  return (
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    '&current=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,weather_code' +
    '&daily=precipitation_probability_max' +
    '&timezone=auto&forecast_days=1'
  );
}

// Transformer le code météo en description
function descriptionCiel(code) {
  if (code === 0) return 'Ciel dégagé';
  if (code <= 2) return 'Partiellement nuageux';
  if (code === 3) return 'Ciel couvert';
  if (code === 45 || code === 48) return 'Brouillard';
  if (code >= 51 && code <= 57) return 'Bruine';
  if (code >= 61 && code <= 67) return 'Pluie';
  if (code >= 71 && code <= 77) return 'Neige';
  if (code >= 80 && code <= 82) return 'Averses';
  if (code === 85 || code === 86) return 'Averses de neige';
  if (code >= 95) return 'Orage';

  return 'Conditions variables';
}

// Conseils automatiques si Gemini est indisponible
function conseilsAutomatiques(meteo) {
  const ressenti = meteo.ressenti;

  let haut;
  let bas;

  // Haut selon la température ressentie
  if (ressenti <= 5) {
    haut = 'Manteau chaud et pull épais.';
  } else if (ressenti <= 12) {
    haut = 'Pull et veste chaude.';
  } else if (ressenti <= 19) {
    haut = 'Veste légère avec un haut à manches longues.';
  } else if (ressenti <= 26) {
    haut = 'T-shirt ou chemise légère.';
  } else {
    haut = 'Vêtements légers et respirants.';
  }

  // Bas selon la température
  if (ressenti <= 14) {
    bas = 'Pantalon long et confortable.';
  } else if (ressenti <= 25) {
    bas = 'Jean ou pantalon léger.';
  } else {
    bas = 'Pantalon léger ou short.';
  }

  // Accessoires selon les conditions
  const accessoires = [];

  if (meteo.pluie != null && meteo.pluie >= SEUIL_PLUIE) {
    if (
      meteo.vent >= SEUIL_VENT ||
      meteo.rafales >= 50
    ) {
      accessoires.push('Imperméable avec capuche');
    } else {
      accessoires.push('Parapluie');
    }
  }

  if (ressenti <= 8) {
    accessoires.push('Écharpe');
  }

  if (ressenti <= 3) {
    accessoires.push('Gants');
  }

  if (ressenti >= 24 && meteo.code <= 2) {
    accessoires.push('Lunettes de soleil ou casquette');
  }

  return {
    haut: haut,
    bas: bas,
    accessoires:
      accessoires.length > 0
        ? accessoires.join(', ') + '.'
        : 'Aucun accessoire particulier nécessaire.',
  };
}

// Une ligne dans la carte de tenue
function LigneTenue({ icone, titre, texte }) {
  return (
    <View style={styles.ligneTenue}>

      <View style={styles.fondIcone}>
        <MaterialCommunityIcons
          name={icone}
          size={25}
          color="#2563EB"
        />
      </View>

      <View style={styles.texteTenue}>
        <Text style={styles.labelTenue}>
          {titre}
        </Text>

        <Text style={styles.valeurTenue}>
          {texte}
        </Text>
      </View>

    </View>
  );
}

// Une alerte météo
function Alerte({ icone, titre, texte, fort }) {
  return (
    <View
      style={[
        styles.alerte,
        fort ? styles.alerteForte : styles.alerteNormale,
      ]}
    >
      <MaterialCommunityIcons
        name={icone}
        size={25}
        color={fort ? '#92400E' : '#166534'}
      />

      <View style={styles.texteAlerte}>
        <Text style={styles.titreAlerte}>
          {titre}
        </Text>

        <Text style={styles.descriptionAlerte}>
          {texte}
        </Text>
      </View>
    </View>
  );
}

// PAGE CONSEILS
export default function Conseils() {

  const [ville, setVille] = useState(VILLE_DEFAUT);
  const [meteo, setMeteo] = useState(null);
  const [conseils, setConseils] = useState(null);

  const [statut, setStatut] = useState('chargement');
  const [erreur, setErreur] = useState('');
  const [source, setSource] = useState('automatique');
  const [iaEnCours, setIaEnCours] = useState(false);
  const [actualisation, setActualisation] = useState(0);

  // Recharger à chaque ouverture de l'onglet
  useFocusEffect(
    useCallback(() => {
      let actif = true;

      async function charger() {
        setStatut('chargement');
        setErreur('');
        setMeteo(null);
        setConseils(null);
        setSource('automatique');
        setIaEnCours(false);

        try {
          // 1. Lire la ville choisie dans Accueil
          const texte = await AsyncStorage.getItem(
            CLE_VILLE_ACTIVE
          );

          let villeChoisie = VILLE_DEFAUT;

          if (texte) {
            const sauvegarde = JSON.parse(texte);

            if (
              typeof sauvegarde.latitude === 'number' &&
              typeof sauvegarde.longitude === 'number'
            ) {
              villeChoisie = sauvegarde;
            }
          }

          if (!actif) return;

          setVille(villeChoisie);

          // 2. Récupérer la vraie météo
          const reponse = await fetch(
            creerAPI(
              villeChoisie.latitude,
              villeChoisie.longitude
            )
          );

          if (!reponse.ok) {
            throw new Error('Erreur API météo');
          }

          const data = await reponse.json();

          if (
            !data.current ||
            !data.daily ||
            typeof data.current.temperature_2m !== 'number' ||
            typeof data.current.apparent_temperature !== 'number'
          ) {
            throw new Error('Données météo manquantes');
          }

          // 3. Préparer les informations
          const mesures = {
            ville: villeChoisie.nom,
            pays: villeChoisie.pays || '',
            temperature: data.current.temperature_2m,
            ressenti: data.current.apparent_temperature,
            vent: data.current.wind_speed_10m ?? null,
            rafales: data.current.wind_gusts_10m ?? null,
            pluie:
              data.daily.precipitation_probability_max?.[0]
              ?? null,
            code: data.current.weather_code,
            ciel: descriptionCiel(
              data.current.weather_code
            ),
          };

          if (!actif) return;

          // 4. Afficher immédiatement des conseils
          setMeteo(mesures);
          setConseils(conseilsAutomatiques(mesures));
          setStatut('ok');

          // 5. Essayer Gemini via un service sécurisé
          setIaEnCours(true);

          try {
            const resultatIA = await demanderConseils(mesures);

            if (actif) {
              setConseils(resultatIA);
              setSource('ia');
            }

          } catch (e) {
            // Les conseils automatiques restent disponibles
            console.log('IA non disponible :', e.message);

          } finally {
            if (actif) {
              setIaEnCours(false);
            }
          }

        } catch (e) {
          console.log('Erreur Conseils :', e);

          if (actif) {
            setErreur('Impossible de récupérer la météo.');
            setStatut('erreur');
          }
        }
      }

      charger();

      return () => {
        actif = false;
      };

    }, [actualisation])
  );

  // Chargement
  if (statut === 'chargement') {
    return (
      <View style={styles.ecranChargement}>
        <ActivityIndicator size="large" color="#2563EB" />

        <Text style={styles.messageChargement}>
          Préparation des conseils météo...
        </Text>
      </View>
    );
  }

  // Erreur réseau
  if (statut === 'erreur' || !meteo || !conseils) {
    return (
      <View style={styles.ecranChargement}>
        <Text style={styles.iconeErreur}>⚠️</Text>

        <Text style={styles.messageErreur}>
          {erreur || 'Conseils indisponibles'}
        </Text>

        <Pressable
          style={styles.bouton}
          onPress={() => setActualisation(n => n + 1)}
        >
          <Text style={styles.boutonTexte}>
            Réessayer
          </Text>
        </Pressable>
      </View>
    );
  }

  // Vérifier les risques météo
  const risquePluie =
    meteo.pluie != null &&
    meteo.pluie >= SEUIL_PLUIE;

  const ventFort =
    (meteo.vent != null && meteo.vent >= SEUIL_VENT) ||
    (meteo.rafales != null && meteo.rafales >= 50);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
    >

      {/* En-tête */}
      <Text style={styles.titre}>
        Conseils météo
      </Text>

      <Text style={styles.ville}>
        📍 {ville.nom}
        {ville.pays ? `, ${ville.pays}` : ''}
      </Text>

      {/* Résumé de la météo */}
      <View style={styles.carte}>

        <Text style={styles.titreCarte}>
          🌤️ Météo du jour
        </Text>

        <View style={styles.ligneMesure}>
          <Text style={styles.labelMesure}>Température</Text>
          <Text style={styles.valeurMesure}>
            {Math.round(meteo.temperature)}°C
          </Text>
        </View>

        <View style={styles.ligneMesure}>
          <Text style={styles.labelMesure}>Ressenti</Text>
          <Text style={styles.valeurMesure}>
            {Math.round(meteo.ressenti)}°C
          </Text>
        </View>

        <View style={styles.ligneMesure}>
          <Text style={styles.labelMesure}>
            Risque de pluie max. aujourd'hui
          </Text>
          <Text style={styles.valeurMesure}>
            {meteo.pluie != null ? `${meteo.pluie}%` : 'N/D'}
          </Text>
        </View>

        <View style={styles.ligneMesure}>
          <Text style={styles.labelMesure}>Vent</Text>
          <Text style={styles.valeurMesure}>
            {meteo.vent != null
              ? `${meteo.vent} km/h`
              : 'N/D'}
          </Text>
        </View>

        <Text style={styles.ciel}>
          {meteo.ciel}
        </Text>

      </View>

      {/* Conseils vestimentaires */}
      <View style={styles.carte}>

        <Text style={styles.titreCarte}>
          👕 Tenue recommandée
        </Text>

        <LigneTenue
          icone="tshirt-crew-outline"
          titre="HAUT"
          texte={conseils.haut}
        />

        <View style={styles.separation} />

        <LigneTenue
          icone="hanger"
          titre="BAS"
          texte={conseils.bas}
        />

        <View style={styles.separation} />

        <LigneTenue
          icone="sunglasses"
          titre="ACCESSOIRES"
          texte={conseils.accessoires}
        />

      </View>

      {/* Origine des conseils */}
      <View style={styles.source}>
        <MaterialCommunityIcons
          name="information-outline"
          size={19}
          color="#45699D"
        />

        <Text style={styles.texteSource}>
          {source === 'ia'
            ? 'Conseils générés par IA à partir de la météo.'
            : 'Conseils automatiques calculés selon la météo.'}
        </Text>
      </View>

      {iaEnCours && (
        <Text style={styles.infoIA}>
          Recherche de conseils IA complémentaires...
        </Text>
      )}

      {/* Alertes pluie */}
      <Alerte
        fort={risquePluie}
        icone={
          risquePluie
            ? 'umbrella-outline'
            : 'check-circle-outline'
        }
        titre={
          meteo.pluie == null
            ? 'Prévisions de pluie indisponibles'
            : risquePluie
              ? `Risque de pluie élevé (${meteo.pluie} %) `
              : `Risque de pluie limité (${meteo.pluie} %) `
        }
        texte={
          meteo.pluie == null
            ? 'Aucune recommandation fiable sur la pluie.'
            : risquePluie
              ? 'Prévois une protection contre la pluie.'
              : 'Parapluie facultatif selon ton trajet.'
        }
      />

      {/* Alertes vent */}
      <Alerte
        fort={ventFort}
        icone={
          ventFort
            ? 'weather-windy'
            : 'check-circle-outline'
        }
        titre={
          ventFort
            ? 'Vent soutenu'
            : 'Vent sans alerte particulière'
        }
        texte={
          ventFort
            ? 'Privilégie une veste coupe-vent ou une capuche.'
            : 'Pas de protection particulière contre le vent.'
        }
      />

      {/* Bouton actualiser */}
      <Pressable
        style={styles.bouton}
        onPress={() => setActualisation(n => n + 1)}
      >
        <MaterialCommunityIcons
          name="refresh"
          size={20}
          color="#FFFFFF"
        />

        <Text style={styles.boutonTexte}>
          Actualiser les conseils
        </Text>
      </Pressable>

      <Text style={styles.mention}>
        Données météorologiques : Open-Meteo
      </Text>

    </ScrollView>
  );
}

// STYLES
const styles = StyleSheet.create({

  page: {
    flex: 1,
    backgroundColor: '#D8E9FF',
  },

  contenu: {
    paddingTop: 35,
    paddingHorizontal: 16,
    paddingBottom: 130,
    gap: 14,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },

  titre: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#174A8B',
    textAlign: 'center',
  },

  ville: {
    fontSize: 18,
    color: '#45699D',
    textAlign: 'center',
    marginBottom: 8,
  },

  carte: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },

  titreCarte: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#174A8B',
    marginBottom: 4,
  },

  ligneMesure: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  labelMesure: {
    fontSize: 14,
    color: '#45699D',
    flex: 1,
  },

  valeurMesure: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#174A8B',
  },

  ciel: {
    fontSize: 14,
    color: '#45699D',
    marginTop: 5,
  },

  ligneTenue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  fondIcone: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E8F1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  texteTenue: {
    flex: 1,
    gap: 4,
  },

  labelTenue: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: 'bold',
  },

  valeurTenue: {
    fontSize: 16,
    color: '#174A8B',
    lineHeight: 23,
  },

  separation: {
    height: 1,
    backgroundColor: '#E7EDF5',
  },

  source: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },

  texteSource: {
    flex: 1,
    fontSize: 12,
    color: '#45699D',
  },

  infoIA: {
    fontSize: 12,
    textAlign: 'center',
    color: '#45699D',
  },

  alerte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 15,
    borderWidth: 1,
    padding: 15,
  },

  alerteForte: {
    backgroundColor: '#FFF1DC',
    borderColor: '#F5C77E',
  },

  alerteNormale: {
    backgroundColor: '#E6F6EA',
    borderColor: '#A9DDB5',
  },

  texteAlerte: {
    flex: 1,
    gap: 4,
  },

  titreAlerte: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#174A8B',
  },

  descriptionAlerte: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },

  bouton: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  boutonTexte: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  ecranChargement: {
    flex: 1,
    backgroundColor: '#D8E9FF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  messageChargement: {
    fontSize: 16,
    color: '#45699D',
    marginTop: 16,
    textAlign: 'center',
  },

  iconeErreur: {
    fontSize: 45,
    marginBottom: 15,
  },

  messageErreur: {
    fontSize: 16,
    color: '#B04848',
    marginBottom: 20,
    textAlign: 'center',
  },

  mention: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
  },

});
