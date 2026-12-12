import { StyleSheet, Text, View, ScrollView, FlatList} from "react-native";
const PREVISIONS = [
  { id: "1", heure: "Maintenant", icone: "☁️", temperature: 18 },
  { id: "2", heure: "15:00", icone: "🌤️", temperature: 19 },
  { id: "3", heure: "16:00", icone: "☀️", temperature: 20 },
  { id: "4", heure: "17:00", icone: "🌤️", temperature: 18 },
  { id: "5", heure: "18:00", icone: "🌥️", temperature: 16 },
  { id: "6", heure: "19:00", icone: "🌙", temperature: 15 },
  { id: "7", heure: "20:00", icone: "🌙", temperature: 14 },
  { id: "8", heure: "21:00", icone: "☁️", temperature: 13 },
];

export default function Details() {
  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.titre}>Détails météo</Text>
      <Text style={styles.ville}>Toulon</Text>
      <Text style={styles.temperature}>☁️ 18°C</Text>
      <Text style={styles.ressenti}>Ressenti 17°C</Text>

      <View style={styles.cartes}>

        <View style={styles.carte}>
          <Text style={styles.icone}>💧</Text>
          <Text style={styles.label}>Humidité</Text>
          <Text style={styles.valeur}>82 %</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>🧭</Text>
          <Text style={styles.label}>Pression</Text>
          <Text style={styles.valeur}>1018</Text>
          <Text style={styles.unite}>hPa</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>☀️</Text>
          <Text style={styles.label}>Indice UV</Text>
          <Text style={styles.valeur}>2</Text>
          <Text style={styles.unite}>Faible</Text>
        </View>

      </View>

      <View style={styles.section}>
        <View style={styles.ligneAir}>
          <Text style={styles.iconeAir}>🌿</Text>

          <View>
            <Text style={styles.label}>Qualité de l'air</Text>
            <Text style={styles.qualite}>Bonne</Text>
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
            <Text style={styles.valeur}>07:28</Text>
            <Text style={styles.label}>Lever</Text>
          </View>

          <View style={styles.soleil}>
            <Text style={styles.icone}>🌇</Text>
            <Text style={styles.valeur}>16:55</Text>
            <Text style={styles.label}>Coucher</Text>
          </View>

        </View>
      </View>
    
      <View style={styles.cartes}>

        <View style={styles.carte}>
          <Text style={styles.icone}>💨</Text>
          <Text style={styles.label}>Vent</Text>
          <Text style={styles.valeur}>15</Text>
          <Text style={styles.unite}>km/h</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>🌬️</Text>
          <Text style={styles.label}>Rafales</Text>
          <Text style={styles.valeur}>28</Text>
          <Text style={styles.unite}>km/h</Text>
        </View>

        <View style={styles.carte}>
          <Text style={styles.icone}>👁️</Text>
          <Text style={styles.label}>Visibilité</Text>
          <Text style={styles.valeur}>10</Text>
          <Text style={styles.unite}>km</Text>
        </View>

      </View>
            <View style={styles.section}>
        <Text style={styles.titreSection}>
          Prévisions horaires
        </Text>

        <FlatList
          data={PREVISIONS}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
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
});