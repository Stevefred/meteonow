
// Service de conseils IA
// L'adresse du serveur est publique.
// La clé Gemini doit rester uniquement sur le serveur.

const URL_SERVICE =
  process.env.EXPO_PUBLIC_CONSEILS_API_URL;

// Envoyer les données météo au serveur de conseils
export async function demanderConseils(meteo) {

  if (!URL_SERVICE) {
    throw new Error('IA_NON_CONFIGUREE');
  }

  const reponse = await fetch(URL_SERVICE, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify({
      meteo: meteo,
    }),
  });

  if (!reponse.ok) {
    throw new Error('IA_INDISPONIBLE');
  }

  const data = await reponse.json();

  // Vérifier que les trois champs sont présents
  if (
    typeof data.haut !== 'string' ||
    typeof data.bas !== 'string' ||
    typeof data.accessoires !== 'string' ||
    !data.haut.trim() ||
    !data.bas.trim() ||
    !data.accessoires.trim()
  ) {
    throw new Error('REPONSE_IA_INVALIDE');
  }

  return {
    haut: data.haut,
    bas: data.bas,
    accessoires: data.accessoires,
  };
}
