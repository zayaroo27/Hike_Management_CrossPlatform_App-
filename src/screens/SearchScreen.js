import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Platform } from 'react-native';
import { searchHikes } from '../db';
import CustomInput from '../components/CustomInput';
import DatePicker from '../components/DatePicker';
import CustomButton from '../components/CustomButton';

export default function SearchScreen({ navigation }) {
  const [q, setQ] = useState({ name: '', location: '', minLengthKm: '', maxLengthKm: '', date: '' });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const onSearch = async () => {
    try {
      setLoading(true);
      const params = {
        name: q.name.trim() || undefined,
        location: q.location.trim() || undefined,
        minLengthKm: q.minLengthKm ? Number(q.minLengthKm) : undefined,
        maxLengthKm: q.maxLengthKm ? Number(q.maxLengthKm) : undefined,
        date: q.date.trim() || undefined,
      };
      const items = await searchHikes(params);
      setResults(items || []);
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Search Error', error.message || 'An error occurred while searching');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search Hikes</Text>
      <View style={styles.row}><Text style={styles.label}>Name</Text><CustomInput style={styles.input} value={q.name} onChangeText={(v) => setQ({ ...q, name: v })} /></View>
      <View style={styles.row}><Text style={styles.label}>Location</Text><CustomInput style={styles.input} value={q.location} onChangeText={(v) => setQ({ ...q, location: v })} /></View>
      <View style={styles.row}><Text style={styles.label}>Min length (km)</Text><CustomInput style={styles.input} keyboardType="numeric" value={q.minLengthKm} onChangeText={(v) => setQ({ ...q, minLengthKm: v })} /></View>
      <View style={styles.row}><Text style={styles.label}>Max length (km)</Text><CustomInput style={styles.input} keyboardType="numeric" value={q.maxLengthKm} onChangeText={(v) => setQ({ ...q, maxLengthKm: v })} /></View>
      <View style={styles.row}>
        <Text style={styles.label}>Date</Text>
        <DatePicker value={q.date ? new Date(q.date + 'T00:00:00') : null} onChange={(d) => setQ({ ...q, date: d.toISOString().slice(0,10) })} mode="date" placeholder="Select date (optional)" />
        {q.date ? (
          <CustomButton title="Clear" onPress={() => setQ({ ...q, date: '' })} style={styles.clearButton} textStyle={styles.clearButtonText} />
        ) : null}
      </View>

      <CustomButton title={loading ? 'Searching...' : 'Search'} onPress={onSearch} style={[styles.searchBtn, loading && styles.searchBtnDisabled]} textStyle={styles.searchBtnText} disabled={loading} />

      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.result} onPress={() => navigation.navigate('HikeDetail', { id: item.id })}>
            <Text style={styles.resultTitle}>{item.name}</Text>
            <Text style={styles.resultMeta}>{item.location} • {item.date} • {item.lengthKm} km</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No results</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  row: { marginTop: 8 },
  label: { marginBottom: 4, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  searchBtn: { marginTop: 12, backgroundColor: '#1e88e5', padding: 12, borderRadius: 8, alignItems: 'center' },
  searchBtnDisabled: { backgroundColor: '#ccc', opacity: 0.6 },
  searchBtnText: { color: '#fff', fontWeight: '600' },
  result: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#eee' },
  resultTitle: { fontWeight: '600' },
  resultMeta: { color: '#666', marginTop: 2 },
  empty: { textAlign: 'center', color: '#666', marginTop: 16 },
  dateText: { color: '#000', fontSize: 16 },
  clearButton: { marginLeft: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#f44336', borderRadius: 8 },
  clearButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
})


