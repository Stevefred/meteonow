const URL_API = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODELE = "gemini-3.5-flash-lite";

const INSTRUCTION =
  "Tu es un conseiller vestimentaire. A partir de la meteo fournie, tu proposes une tenue adaptee. " +
  "Reponds en francais avec des phrases courtes et concretes. " +
  "Le champ haut decrit ce qu'il faut porter sur le torse, le champ bas ce qu'il faut porter sur les jambes. " +
  "Le champ accessoires liste les accessoires utiles selon la meteo, par exemple parapluie, lunettes de soleil, casquette, echarpe, gants ou bonnet. " +
  "Si aucun accessoire n'est utile, reponds : Aucun accessoire necessaire. " +
  "La personne porte toujours des baskets, ne parle pas des chaussures.";

const SCHEMA = {
  type: "object",
  properties: {
    haut: { type: "string" },
    bas: { type: "string" },
    accessoires: { type: "string" },
  },
  required: ["haut", "bas", "accessoires"],
};

function construirePrompt(meteo) {
  return (
    "Ville : " +
    meteo.ville +
    "\n" +
    "Temperature : " +
    meteo.temperature +
    " degres\n" +
    "Temperature ressentie : " +
    meteo.ressenti +
    " degres\n" +
    "Probabilite de pluie : " +
    meteo.pluie +
    " %\n" +
    "Vent : " +
    meteo.vent +
    " km/h\n" +
    "Rafales : " +
    meteo.rafales +
    " km/h\n" +
    "Ciel : " +
    meteo.ciel +
    "\n" +
    "Propose une tenue pour sortir aujourd'hui."
  );
}

export async function demanderConseils(meteo) {
  const cle = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  if (!cle) {
    throw new Error("CLE_ABSENTE");
  }

  const reponse = await fetch(URL_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": cle,
    },
    body: JSON.stringify({
      model: MODELE,
      input: construirePrompt(meteo),
      system_instruction: INSTRUCTION,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: SCHEMA,
      },
    }),
  });

  if (!reponse.ok) {
    throw new Error("ERREUR_API");
  }

  const data = await reponse.json();

  const etape = (data.steps || []).find((e) => e.type === "model_output");
  if (!etape) {
    throw new Error("ERREUR_API");
  }

  const bloc = (etape.content || []).find((c) => c.type === "text");
  if (!bloc) {
    throw new Error("ERREUR_API");
  }

  const conseils = JSON.parse(bloc.text);

  if (!conseils.haut || !conseils.bas || !conseils.accessoires) {
    throw new Error("ERREUR_API");
  }

  return conseils;
}
