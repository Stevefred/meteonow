
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

// API : météo actuelle + prévisions sur 5 jours
const API =
  'https://api.open-meteo.com/v1/forecast?latitude=43.12&longitude=5.93&current=temperature_2m,apparent_temperature,wind_speed_10m,relative_humidity_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FParis&forecast_days=5';

// Transformer un code météo en icône et description
function infosCiel(code, nuit = false) {
  if (code === 0) {
    return { icone: nuit ? '🌙' : '☀️', texte: 'Ciel dégagé' };
  }

  if (code === 1 || code === 2) {
    return { icone: '🌤️', texte: 'Partiellement nuageux' };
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

export default function HomeScreen() {
  const [meteo, setMeteo] = useState(null);
  const [previsions, setPrevisions] = useState([]);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function chargerMeteo() {
      try {
        const reponse = await fetch(API);

        if (!reponse.ok) {
          throw new Error('Erreur API');
        }

        const data = await reponse.json();

        // Météo actuelle
        setMeteo(data.current);

        // Transformer les tableaux de l'API
        // en une liste de 5 objets
        const jours = data.daily.time.map((date, i) => ({
          date: date,
          code: data.daily.weather_code[i],
          max: data.daily.temperature_2m_max[i],
          min: data.daily.temperature_2m_min[i],
        }));

        setPrevisions(jours);

      } catch (e) {
        console.log(e);
        setErreur('Météo indisponible');
      }
    }

    chargerMeteo();
  }, []);

  // Description et icône du ciel actuel
  const ciel = meteo
    ? infosCiel(meteo.weather_code, meteo.is_day === 0)
    : null;

  return (
    <View style={styles.container}>

      <Text style={styles.titre}>MeteoNow</Text>

      <Text style={styles.ville}>Toulon</Text>

      {/* Icône et température sur une même ligne */}
      <View style={styles.ligneCiel}>
        <Text style={styles.iconeCiel}>
          {ciel ? ciel.icone : '🌤️'}
        </Text>

        <Text style={styles.temperature}>
          {meteo
            ? `${Math.round(meteo.temperature_2m)}°C`
            : erreur || 'Chargement...'}
        </Text>
      </View>

      <Text style={styles.description}>
        {meteo
          ? `${ciel.texte} · Ressenti ${Math.round(meteo.apparent_temperature)}°C`
          : ''}
      </Text>

      {/* Cartes vent et humidité */}
      <View style={styles.ligneInfos}>
        <View style={styles.carte}>
          <Text style={styles.texteCarte}>💨 Vent</Text>
          <Text style={styles.valeurCarte}>
            {meteo ? `${meteo.wind_speed_10m} km/h` : '--'}
          </Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.texteCarte}>💧 Humidité</Text>
          <Text style={styles.valeurCarte}>
            {meteo ? `${meteo.relative_humidity_2m}%` : '--'}
          </Text>
        </View>
      </View>

      {/* Prévisions météo */}
      <Text style={styles.titreListe}>
        Prévisions sur 5 jours
      </Text>

      <FlatList
        style={styles.liste}
        data={previsions}
        keyExtractor={(item) => item.date}
        renderItem={({ item }) => (
          <View style={styles.ligneJour}>
            <Text style={styles.dateJour}>
              {item.date.slice(8, 10)}/{item.date.slice(5, 7)}
            </Text>

            <Text style={styles.iconeJour}>
              {infosCiel(item.code).icone}
            </Text>

            <Text style={styles.tempJour}>
              {Math.round(item.max)}° / {Math.round(item.min)}°
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.description}>
            {erreur || 'Chargement des prévisions...'}
          </Text>
        }
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D8E9FF',
    alignItems: 'center',
    paddingTop: 55,
    paddingHorizontal: 20,
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#174A8B',
  },

  ville: {
    fontSize: 30,
    color: '#174A8B',
    marginTop: 16,
  },

  ligneCiel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },

  iconeCiel: {
    fontSize: 48,
  },

  temperature: {
    fontSize: 50,
    color: '#174A8B',
  },

  description: {
    fontSize: 18,
    color: '#174A8B',
    marginTop: 8,
    textAlign: 'center',
  },

  ligneInfos: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 25,
  },

  carte: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  texteCarte: {
    fontSize: 16,
    color: '#174A8B',
  },

  valeurCarte: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#174A8B',
    marginTop: 8,
  },

  titreListe: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#174A8B',
    alignSelf: 'flex-start',
    marginTop: 30,
    marginBottom: 12,
  },

  liste: {
    width: '100%',
    flex: 1,
  },

  ligneJour: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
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
});
