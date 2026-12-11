import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { demanderConseils } from "../utils/ia";

const meteo = {
  ville: "Toulon",
  temperature: 18,
  ressenti: 17,
  pluie: 55,
  vent: 15,
  rafales: 28,
  ciel: "quelques nuages",
};

const SEUIL_PLUIE = 50;
const SEUIL_VENT = 30;

function Alerte(props) {
  return (
    <View
      style={[
        styles.alerte,
        props.fort ? styles.alerteOrange : styles.alerteVerte,
      ]}
    >
      <MaterialCommunityIcons
        name={props.icone}
        size={26}
        color={props.fort ? "#7C2D12" : "#14532D"}
      />
      <View style={styles.alerteCorps}>
        <Text
          style={[
            styles.alerteTitre,
            props.fort ? styles.texteOrange : styles.texteVert,
          ]}
        >
          {props.titre}
        </Text>
        <Text style={props.fort ? styles.texteOrange : styles.texteVert}>
          {props.texte}
        </Text>
      </View>
    </View>
  );
}

function Message(props) {
  return (
    <View style={styles.carteMessage}>
      <MaterialCommunityIcons name={props.icone} size={32} color="#7C2D12" />
      <Text style={styles.messageTitre}>{props.titre}</Text>
      <Text style={styles.messageTexte}>{props.texte}</Text>
    </View>
  );
}

function LigneTenue(props) {
  return (
    <View style={styles.ligne}>
      <View style={styles.icone}>
        <MaterialCommunityIcons name={props.icone} size={24} color="#1D4ED8" />
      </View>
      <View style={styles.ligneCorps}>
        <Text style={styles.ligneTitre}>{props.titre}</Text>
        <Text style={styles.ligneTexte}>{props.texte}</Text>
      </View>
    </View>
  );
}

export default function Conseils() {
  const [statut, setStatut] = useState("chargement");
  const [conseils, setConseils] = useState(null);

  async function charger() {
    setStatut("chargement");
    try {
      const resultat = await demanderConseils(meteo);
      setConseils(resultat);
      setStatut("ok");
    } catch (erreur) {
      if (erreur.message === "CLE_ABSENTE") {
        setStatut("cle_absente");
      } else {
        setStatut("erreur");
      }
    }
  }

  useEffect(() => {
    charger();
  }, []);

  const risquePluie = meteo.pluie >= SEUIL_PLUIE;
  const ventFort = meteo.vent >= SEUIL_VENT;
  const enChargement = statut === "chargement";

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
      <Text style={styles.titre}>Conseils IA</Text>

      {statut === "chargement" && (
        <View style={styles.carteMessage}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.messageTexte}>
            Gemini prépare tes conseils...
          </Text>
        </View>
      )}

      {statut === "cle_absente" && (
        <Message
          icone="key-outline"
          titre="Clé API absente"
          texte="Ajoute EXPO_PUBLIC_GEMINI_API_KEY dans le fichier .env, puis relance Expo avec --clear."
        />
      )}

      {statut === "erreur" && (
        <Message
          icone="alert-circle-outline"
          titre="Conseils indisponibles"
          texte="Impossible de récupérer les conseils. Vérifie ta connexion et réessaie."
        />
      )}

      {statut === "ok" && (
        <View>
          <View style={styles.bulle}>
            <Text style={styles.bulleTexte}>
              Il fait {meteo.temperature} °C à {meteo.ville} (ressenti{" "}
              {meteo.ressenti} °C) avec {meteo.ciel}. Voici mes conseils pour
              aujourd'hui :
            </Text>
          </View>

          <View style={styles.carte}>
            <LigneTenue
              titre="HAUT"
              texte={conseils.haut}
              icone="tshirt-crew-outline"
            />
            <LigneTenue titre="BAS" texte={conseils.bas} icone="hanger" />
            <LigneTenue
              titre="ACCESSOIRES"
              texte={conseils.accessoires}
              icone="sunglasses"
            />
          </View>
        </View>
      )}

      <Alerte
        fort={risquePluie}
        icone={risquePluie ? "umbrella-outline" : "check-circle-outline"}
        titre={
          risquePluie
            ? "Averses possibles (" + meteo.pluie + " %)"
            : "Pluie peu probable (" + meteo.pluie + " %)"
        }
        texte={
          risquePluie ? "Prends un parapluie." : "Pas besoin de parapluie."
        }
      />

      <Alerte
        fort={ventFort}
        icone={ventFort ? "weather-windy" : "check-circle-outline"}
        titre={
          ventFort
            ? "Vent fort (" +
              meteo.vent +
              " km/h, rafales " +
              meteo.rafales +
              " km/h)"
            : "Vent faible (" + meteo.vent + " km/h)"
        }
        texte={ventFort ? "Mets une capuche." : "Pas besoin de capuche."}
      />

      <Pressable
        style={[styles.bouton, { opacity: enChargement ? 0.5 : 1 }]}
        onPress={charger}
        disabled={enChargement}
      >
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
  bulle: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  bulleTexte: {
    fontSize: 16,
    lineHeight: 22,
  },
  carte: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  carteMessage: {
    backgroundColor: "#F8FAFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  messageTitre: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#7C2D12",
  },
  messageTexte: {
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
    color: "#334155",
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  icone: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#DCE8FB",
    alignItems: "center",
    justifyContent: "center",
  },
  ligneCorps: {
    flex: 1,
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
