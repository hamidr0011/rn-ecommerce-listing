import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View, NativeModules, Platform, StatusBar as RNStatusBar } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const SERVER_PORT = '5001';
const scriptURL = NativeModules.SourceCode?.scriptURL || '';
const hostMatch = scriptURL.match(/(?:exp|http|https):\/\/([^:\/]+)(?::\d+)?/);
const hostUri = Constants.expoConfig?.hostUri || '';
const hostFromExpo = hostUri ? hostUri.split(':')[0] : '';
const rawHost = hostFromExpo || hostMatch?.[1] || 'localhost';
const isLoopback = rawHost === 'localhost' || rawHost === '127.0.0.1';
const host = isLoopback ? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost') : rawHost;
const BASE_URL = `http://${host}:${SERVER_PORT}`;
const USD_TO_PKR = 278;

function formatPKR(amount) {
  const value = Number(amount || 0) * USD_TO_PKR;
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(value);
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const topOffset = Platform.OS === 'android'
    ? Math.max(insets.top, RNStatusBar.currentHeight || 0) + 18
    : insets.top + 12;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${BASE_URL}/products`)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load products');
        return res.json();
      })
      .then(setProducts)
      .catch((e) => setError(`${e.message}. API: ${BASE_URL}/products`))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={[styles.stateContainer, { paddingTop: topOffset }]}>
        <ActivityIndicator size="large" color="#0B57D0" />
        <Text style={styles.stateText}>Loading premium products...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.stateContainer, { paddingTop: topOffset }]}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Text style={styles.errorHint}>If you are on a real phone, start Expo with LAN and keep phone/laptop on same Wi-Fi.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: topOffset }]}> 
      <View style={styles.headerWrap}>
        <Text style={styles.header}>Galaxy Store</Text>
        <Text style={styles.subHeader}>Curated picks for your ecosystem</Text>
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.listContent, { paddingBottom: Math.max(insets.bottom + 20, 28) }]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={styles.content}>
              <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.caption}>Official Edition</Text>
              <Text style={styles.price}>{formatPKR(item.price)}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF3FA' },
  headerWrap: { paddingHorizontal: 18, paddingTop: 0, paddingBottom: 4 },
  header: { fontSize: 30, fontWeight: '800', color: '#0B1B37', letterSpacing: 0.2 },
  subHeader: { fontSize: 14, color: '#5A6F91', marginTop: 2 },
  listContent: { paddingHorizontal: 16, paddingBottom: 22, paddingTop: 8 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 12,
    shadowColor: '#10203C',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  image: { width: 82, height: 82, borderRadius: 16, backgroundColor: '#E2EAF6' },
  content: { flex: 1, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: '#10213E' },
  caption: { marginTop: 4, color: '#7085A7', fontSize: 12 },
  price: { marginTop: 8, fontSize: 19, fontWeight: '800', color: '#0B57D0' },
  stateContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF3FA', paddingHorizontal: 24 },
  stateText: { marginTop: 10, color: '#597093', fontSize: 14 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: '#8F1D1D', textAlign: 'center', maxWidth: '90%' },
  errorText: { marginTop: 8, color: '#B33D3D', textAlign: 'center', maxWidth: '90%', lineHeight: 20 },
  errorHint: { marginTop: 8, color: '#6D4A4A', fontSize: 12, textAlign: 'center', maxWidth: '90%', lineHeight: 18 },
});


