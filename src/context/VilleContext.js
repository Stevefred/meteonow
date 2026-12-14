
import {
    createContext,
    useContext,
    useState,
} from 'react';

const VilleContext = createContext(null);

export function VilleProvider({ children }) {
  const [ville, setVille] = useState({
    nom: 'Toulon',
    pays: 'France',
    latitude: 43.12,
    longitude: 5.93,
  });

  return (
    <VilleContext.Provider value={{ ville, setVille }}>
      {children}
    </VilleContext.Provider>
  );
}

export function useVille() {
  const contexte = useContext(VilleContext);

  if (!contexte) {
    throw new Error('VilleProvider manquant');
  }

  return contexte;
}
