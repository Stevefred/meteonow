import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
function getWeatherIcon(code, isDay = 1) {
  if (code === 0)
    return isDay ? "☀️" : "🌙";
  if (code === 1)
    return isDay ? "🌤️" : "🌙";
  if (code === 2)
    return "⛅";
  if (code === 3)
    return "☁️";
  if (code === 45 || code === 48)
    return "🌫️";
  if (code >= 51 && code <= 57)
    return "🌦️";
  if (code >= 61 && code <= 67)
    return "🌧️";
  if (code >= 71 && code <= 77)
    return "❄️";
  if (code >= 80 && code <= 82)
    return "🌧️";
  if (code === 85 || code === 86)
    return "🌨️";
  if (code >= 95 && code <= 99)
    return "⛈️";
  return "🌡️";
}
function getQualiteAir(aqi) {
  if (aqi == null)
    return "Indisponible";
  if (aqi <= 20)
    return "Bonne";
  if (aqi <= 40)
    return "Acceptable";
  if (aqi <= 60)
    return "Modérée";
  if (aqi <= 80)
    return "Mauvaise";
  if (aqi <= 100)
    return "Très mauvaise";
  return "Extrêmement mauvaise";
}
function getCouleurAir(aqi) {
  if (aqi == null)
    return "#64748B";
  if (aqi <= 20)
    return "#15803D";
  if (aqi <= 40)
    return "#65A30D";
  if (aqi <= 60)
    return "#CA8A04";
  if (aqi <= 80)
    return "#EA580C";
  if (aqi <= 100)
    return "#DC2626";
  return "#7E22CE";
}
export default function Details() {
  const [meteo, setMeteo] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [qualiteAir, setQualiteAir] = useState(null);
  const [actualisation, setActualisation] = useState(0);
  useEffect(() => {
    async function recupererMeteo() {
      setChargement(true);
      setErreur(null);
      try {
        const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=43.1242&longitude=5.928&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,weather_code,wind_speed_10m,wind_gusts_10m,is_day&hourly=temperature_2m,weather_code,visibility,uv_index,is_day&daily=sunrise,sunset&timezone=Europe%2FParis");
        if (!response.ok) {
          throw new Error("Erreur API");
        }
        const data = await response.json();
        setMeteo(data);
      } catch (error) {
        setErreur("Impossible de récupérer la météo");
        console.error(error);
      } finally {
        setChargement(false);
      }
    }
    recupererMeteo();
  }, [actualisation]);
  useEffect(() => {
    async function recupererQualiteAir() {
      try {
        const response = await fetch("https://air-quality-api.open-meteo.com/v1/air-quality?latitude=43.1242&longitude=5.928&current=european_aqi&timezone=Europe%2FParis");
        if (!response.ok) {
          throw new Error("Erreur API qualité de l'air");
        }
        const data = await response.json();
        setQualiteAir(data.current.european_aqi);
      } catch (error) {
        setQualiteAir(null);
        console.error(error);
      }
    }
    recupererQualiteAir();
  }, [actualisation]);
  if (chargement) {
    return (
      <View style={styles.ecranChargement}>
        <ActivityIndicator size="large" color="#2563EB"/>

        <Text style={styles.messageChargement}>
          Chargement de la météo...
        </Text>
      </View>
    );
  }
  if (erreur || !meteo) {
    return (
      <View style={styles.ecranChargement}>
        <Text style={styles.iconeErreur}>⚠️</Text>

        <Text style={styles.messageErreur}>
          {erreur || "Météo indisponible"}
        </Text>

        <Pressable style={styles.boutonActualiser} onPress={() => setActualisation(prev => prev + 1)}>
          <Text style={styles.texteActualiser}>
            Réessayer
          </Text>
        </Pressable>
      </View>
    );
  }
  const heureActuelle = meteo.current.time.slice(0, 13) + ":00";
  const indexHeure = meteo.hourly.time.indexOf(heureActuelle);
  const indiceUV = meteo.hourly.uv_index[indexHeure];
  const visibilite = meteo.hourly.visibility[indexHeure];
  const previsions = [
    {
      id: "maintenant",
      heure: "Maintenant",
      icone: getWeatherIcon(meteo.current.weather_code, meteo.current.is_day),
      temperature: Math.round(meteo.current.temperature_2m),
    },
    ...meteo.hourly.time
      .map((heure, index) => ({
      id: heure,
      heure: heure.slice(11, 16),
      icone: getWeatherIcon(meteo.hourly.weather_code[index], meteo.hourly.is_day[index]),
      temperature: Math.round(meteo.hourly.temperature_2m[index]),
      dateComplete: heure,
    }))
      .filter((item) => item.dateComplete > meteo.current.time)
      .slice(0, 7),
  ];
  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.titre}>Détails météo</Text>
      <Text style={styles.ville}>Toulon</Text>
      <Pressable style={styles.boutonActualiser} onPress={() => setActualisation(prev => prev + 1)}>
        <Text style={styles.texteActualiser}>
          🔄 Actualiser
        </Text>
      </Pressable>
      <Text style={styles.derniereMaj}>
        Dernière mise à jour : {meteo.current.time.slice(11, 16)}
      </Text>
      <Text style={styles.temperature}>{getWeatherIcon(meteo.current.weather_code, meteo.current.is_day)}{" "}
        {Math.round(meteo.current.temperature_2m)}°C
      </Text>

      <Text style={styles.ressenti}>
        Ressenti {Math.round(meteo.current.apparent_temperature)}°C
      </Text>

      <View style={styles.cartes}>

        <View style={styles.carte}>
          <Text style={styles.icone}>💧</Text>
          <Text style={styles.label}>Humidité</Text>
          <Text style={styles.valeur}> {meteo.current.relative_humidity_2m} %</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>🧭</Text>
          <Text style={styles.label}>Pression</Text>
          <Text style={styles.valeur}>{Math.round(meteo.current.surface_pressure)}</Text>
          <Text style={styles.unite}>hPa</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>☀️</Text>
          <Text style={styles.label}>Indice UV</Text>
          <Text style={styles.valeur}>{indiceUV ?? "N/D"}</Text>
          <Text style={styles.unite}>
            {indiceUV == null ? "Indisponible" :
            indiceUV < 3 ? "Faible" :
            indiceUV < 6 ? "Modéré" :
            indiceUV < 8 ? "Élevé" :
            indiceUV < 11 ? "Très élevé" :
            "Extrême"}
          </Text>
        </View>

      </View>

      <View style={styles.section}>
        <View style={styles.ligneAir}>
          <Text style={styles.iconeAir}>🌿</Text>

          <View>
            <Text style={styles.label}>Qualité de l'air</Text>
            <Text style={[styles.qualite, { color: getCouleurAir(qualiteAir) }
              ]}>
              {getQualiteAir(qualiteAir)}
            </Text>

            <Text style={styles.unite}>
              AQI : {qualiteAir ?? "N/D"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.titreSection}>
          Lever / coucher du soleil
        </Text>

        <View style={styles.ligneSoleil}>

          <View style={styles.soleil}>
            <Text style={styles.icone}>🌅</Text>
            <Text style={styles.valeur}>{meteo.daily.sunrise[0].slice(11, 16)}</Text>
            <Text style={styles.label}>Lever</Text>
          </View>

          <View style={styles.soleil}>
            <Text style={styles.icone}>🌇</Text>
            <Text style={styles.valeur}> {meteo.daily.sunset[0].slice(11, 16)}</Text>
            <Text style={styles.label}>Coucher</Text>
          </View>

        </View>
      </View>
  
      <View style={styles.cartes}>

        <View style={styles.carte}>
          <Text style={styles.icone}>💨</Text>
          <Text style={styles.label}>Vent</Text>
          <Text style={styles.valeur}> {meteo.current.wind_speed_10m}</Text>
          <Text style={styles.unite}>km/h</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>🌬️</Text>
          <Text style={styles.label}>Rafales</Text>
          <Text style={styles.valeur}> {meteo.current.wind_gusts_10m}</Text>
          <Text style={styles.unite}>km/h</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>👁️</Text>
          <Text style={styles.label}>Visibilité</Text>
          <Text style={styles.valeur}> {visibilite != null ? (visibilite / 1000).toFixed(1) : "N/D"}
          </Text>
          <Text style={styles.unite}>km</Text>
        </View>

      </View>
      <View style={styles.section}>
        <Text style={styles.titreSection}>
          Prévisions horaires
        </Text>

        <FlatList data={previsions} horizontal={true} showsHorizontalScrollIndicator={false} keyExtractor={(item) => item.id} renderItem={({ item }) => (<View style={styles.carteHoraire}>
          <Text style={styles.heure}>
            {item.heure}
          </Text>

          <Text style={styles.icone}>
            {item.icone}
          </Text>

          <Text style={styles.valeur}>
            {item.temperature}°C
          </Text>
        </View>)}/>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#DCEBFF",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  titre: {
    fontSize: 24,
    fontWeight: "bold",
  },
  ville: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 20,
  },
  temperature: {
    fontSize: 48,
    fontWeight: "bold",
    marginTop: 20,
  },
  ressenti: {
    fontSize: 16,
    color: "#475569",
  },
  cartes: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 450,
    gap: 10,
    marginTop: 25,
  },
  carte: {
    flex: 1,
    backgroundColor: "#F5F9FF",
    borderRadius: 15,
    padding: 15,
    alignItems: "center",
  },
  icone: {
    fontSize: 25,
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 5,
  },
  valeur: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#15243C",
  },
  unite: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },
  section: {
    backgroundColor: "#F5F9FF",
    borderRadius: 15,
    padding: 15,
    width: "100%",
    maxWidth: 450,
    marginTop: 12,
  },
  ligneAir: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  iconeAir: {
    fontSize: 28,
  },
  qualite: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#15803D",
  },
  titreSection: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#15243C",
    marginBottom: 10,
  },
  ligneSoleil: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  soleil: {
    alignItems: "center",
    flex: 1,
  },
  carteHoraire: {
    backgroundColor: "#E5EEFC",
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    width: 90,
    alignItems: "center",
    gap: 8,
  },
  heure: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "bold",
  },
  boutonActualiser: {
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
  },
  texteActualiser: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  derniereMaj: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 8,
  },
  ecranChargement: {
    flex: 1,
    backgroundColor: "#DCEBFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  messageChargement: {
    fontSize: 16,
    color: "#475569",
    marginTop: 15,
  },
  iconeErreur: {
    fontSize: 45,
    marginBottom: 15,
  },
  messageErreur: {
    fontSize: 16,
    color: "#DC2626",
    textAlign: "center",
    marginBottom: 15,
  },
});
