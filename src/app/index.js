import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>MeteoNow</Text>
      <Text style ={styles.ville}> Toulon </Text>
      <Text style ={styles. temperature}> 20°C </Text>
      <Text style ={styles.description}>  Nuageux.Ressenti 19°C </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#D8E9FF',
    alignItems: 'center',
    paddingTop: 55,
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#174A8B',
  },
  ville: {
    fontSize: 30,
    color: '#174a8b',
    marginTop: 16,
  },
  temperature: {
    fontSize: 50,
    color: '#174a8b',
    marginTop: 8,
  },
  description: {
    fontSize: 18,
    color: '#174a8b',
    marginTop: 8,
  },
});
