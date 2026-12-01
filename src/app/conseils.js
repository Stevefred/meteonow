import { StyleSheet, Text, View } from "react-native";

export default function Conseils() {
  const meteo = {
    ville: "Toulon",
    temperature: 18,
    ressenti: 17,
    ciel: "quelques nuages",
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Conseils IA</Text>
      <Text style={styles.ville}>{meteo.ville}</Text>

      <Text style={styles.resume}>
        Il fait {meteo.temperature} °C à {meteo.ville} (ressenti :{" "}
        {meteo.ressenti} °C) avec {meteo.ciel}.
      </Text>
      <Text style={styles.titre}> Voici mes conseils pour aujourd'hui : </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: "#F5F7FA",
  },
  titre: {
    fontSize: 28,
    fontWeight: "bold",
  },
  ville: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 20,
  },
  resume: {
    fontSize: 16,
    marginBottom: 20,
  },
});
