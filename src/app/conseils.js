import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const meteo = {
  ville: "Toulon",
  temperature: 18,
  ressenti: 17,
  pluie: 55,
  vent: 15,
  rafales: 28,
};

const conseils = {
  ciel: "quelques nuages",
  haut: "Une veste légère",
  bas: "Un pantalon",
  chaussures: "Des baskets fermées",
};

const SEUIL_PLUIE = 50;
const SEUIL_VENT = 30;

export default function Conseils() {
  const tenue = [
    {
      id: "haut",
      titre: "HAUT",
      texte: conseils.haut,
      icone: "tshirt-crew-outline",
    },
    { id: "bas", titre: "BAS", texte: conseils.bas, icone: "hanger" },
    {
      id: "chaussures",
      titre: "CHAUSSURES",
      texte: conseils.chaussures,
      icone: "shoe-sneaker",
    },
  ];

  const risquePluie = meteo.pluie >= SEUIL_PLUIE;
  const ventFort = meteo.vent >= SEUIL_VENT;

  function actualiser() {
    console.log("Actualiser les conseils");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
      <Text style={styles.titre}>Conseils IA</Text>
      <View style={styles.badge}>
        <MaterialCommunityIcons name="creation" size={16} color="#4338CA" />
        <Text style={styles.badgeTexte}>Réponse générée par Gemini</Text>
      </View>

      <View style={styles.bulle}>
        <Text style={styles.bulleTexte}>
          Il fait {meteo.temperature} °C à {meteo.ville} (ressenti{" "}
          {meteo.ressenti} °C) avec {conseils.ciel}. Voici mes conseils pour
          aujourd'hui :
        </Text>
      </View>

      <View style={styles.carte}>
        {tenue.map((ligne, index) => (
          <View
            key={ligne.id}
            style={[styles.ligne, index > 0 && styles.ligneSeparee]}
          >
            <View style={styles.icone}>
              <MaterialCommunityIcons
                name={ligne.icone}
                size={24}
                color="#1D4ED8"
              />
            </View>
            <View>
              <Text style={styles.ligneTitre}>{ligne.titre}</Text>
              <Text style={styles.ligneTexte}>{ligne.texte}</Text>
            </View>
          </View>
        ))}
      </View>

      {risquePluie ? (
        <View style={[styles.alerte, styles.alerteOrange]}>
          <MaterialCommunityIcons
            name="umbrella-outline"
            size={26}
            color="#7C2D12"
          />
          <View style={styles.alerteCorps}>
            <Text style={[styles.alerteTitre, styles.texteOrange]}>
              Averses possibles ({meteo.pluie} %)
            </Text>
            <Text style={styles.texteOrange}>Prends un parapluie.</Text>
          </View>
        </View>
      ) : (
        <View style={[styles.alerte, styles.alerteVerte]}>
          <MaterialCommunityIcons
            name="check-circle-outline"
            size={26}
            color="#14532D"
          />
          <View style={styles.alerteCorps}>
            <Text style={[styles.alerteTitre, styles.texteVert]}>
              Pluie peu probable ({meteo.pluie} %)
            </Text>
            <Text style={styles.texteVert}>Pas besoin de parapluie.</Text>
          </View>
        </View>
      )}

      {ventFort ? (
        <View style={[styles.alerte, styles.alerteOrange]}>
          <MaterialCommunityIcons
            name="weather-windy"
            size={26}
            color="#7C2D12"
          />
          <View style={styles.alerteCorps}>
            <Text style={[styles.alerteTitre, styles.texteOrange]}>
              Vent fort ({meteo.vent} km/h, rafales {meteo.rafales} km/h)
            </Text>
            <Text style={styles.texteOrange}>Mets une capuche.</Text>
          </View>
        </View>
      ) : (
        <View style={[styles.alerte, styles.alerteVerte]}>
          <MaterialCommunityIcons
            name="check-circle-outline"
            size={26}
            color="#14532D"
          />
          <View style={styles.alerteCorps}>
            <Text style={[styles.alerteTitre, styles.texteVert]}>
              Vent faible ({meteo.vent} km/h)
            </Text>
            <Text style={styles.texteVert}>Pas besoin de capuche.</Text>
          </View>
        </View>
      )}

      <Pressable style={styles.bouton} onPress={actualiser}>
        <Text style={styles.boutonTexte}>Actualiser les conseils</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#DCE8FB",
  },
  contenu: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 14,
  },
  titre: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "center",
    backgroundColor: "#F1F4FD",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  badgeTexte: {
    color: "#4338CA",
    fontWeight: "bold",
    fontSize: 13,
  },
  bulle: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    padding: 16,
  },
  bulleTexte: {
    fontSize: 16,
    lineHeight: 22,
  },
  carte: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
  },
  ligneSeparee: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  icone: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#DCE8FB",
    alignItems: "center",
    justifyContent: "center",
  },
  ligneTitre: {
    fontSize: 12,
    color: "#64748B",
    letterSpacing: 1,
  },
  ligneTexte: {
    fontSize: 17,
    fontWeight: "bold",
  },
  alerte: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  alerteOrange: {
    backgroundColor: "#FFF1DC",
    borderColor: "#F5C77E",
  },
  alerteVerte: {
    backgroundColor: "#E6F6EA",
    borderColor: "#A9DDB5",
  },
  alerteCorps: {
    flex: 1,
  },
  alerteTitre: {
    fontWeight: "bold",
    fontSize: 15,
  },
  texteOrange: {
    color: "#7C2D12",
  },
  texteVert: {
    color: "#14532D",
  },
  bouton: {
    backgroundColor: "#2563EB",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  boutonTexte: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
