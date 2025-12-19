import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Alert, StyleSheet } from 'react-native';
import { listHikes, deleteHike, deleteDatabase } from '../db';
import CustomButton from '../components/CustomButton';
import Thumbnail from '../components/Thumbnail';

export default function HikeListScreen({ navigation }) {
  const [hikes, setHikes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const items = await listHikes();
    setHikes(items);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', load);
    load();
    return unsubscribe;
  }, [navigation, load]);

  const onDelete = (id) => {
    Alert.alert('Delete Hike', 'Are you sure you want to delete this hike?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteHike(id);
            await load();
          } catch (error) {
            console.error('Error deleting hike:', error);
            Alert.alert('Error', `Failed to delete hike: ${error?.message || 'Unknown error'}`);
          }
        },
      },
    ]);
  };

  const onDeleteDatabase = () => {
    Alert.alert(
      'Delete Database',
      'Are you sure you want to delete the entire database? This will remove all hikes and observations. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDatabase();
              await load();
            } catch (error) {
              console.error('Error deleting database:', error);
              Alert.alert('Error', `Failed to delete database: ${error?.message || 'Unknown error'}`);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('HikeDetail', { id: item.id })}
      style={styles.item}
    >
      <Thumbnail uri={item.photoUri} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.meta}>
          {item.location} • {item.date} • {item.lengthKm} km • {item.difficulty}
          {item.latitude != null && item.longitude != null ? ' • GPS' : ''}
        </Text>
      </View>
      <CustomButton title="Edit" onPress={() => navigation.navigate('HikeForm', { id: item.id })} style={styles.actionButton} textStyle={styles.actionText} />
      <CustomButton title="Delete" onPress={() => onDelete(item.id)} style={[styles.actionButton, { backgroundColor: '#fff' }]} textStyle={[styles.actionText, { color: '#d11' }]} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Hikes</Text>
        <View style={styles.headerActions}>
          <CustomButton title="Delete DB" onPress={onDeleteDatabase} style={styles.deleteDbButton} textStyle={styles.deleteDbText} />
          <TouchableOpacity onPress={() => navigation.navigate('Search')}>
            <Text style={styles.link}>Search</Text>
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={hikes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }} />
        }
        ListEmptyComponent={<Text style={styles.empty}>No hikes yet. Add one!</Text>}
        contentContainerStyle={hikes.length ? undefined : { flex: 1, justifyContent: 'center', alignItems: 'center' }}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('HikeForm')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '600' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  link: { color: '#1e88e5', fontSize: 16, marginLeft: 16 },
  deleteDbButton: { paddingHorizontal: 8, paddingVertical: 4 },
  deleteDbText: {fontSize: 16, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#ddd' },
  name: { fontSize: 16, fontWeight: '600' },
  meta: { color: '#666', marginTop: 4 },
  thumbnail: { width: 64, height: 64, borderRadius: 12, marginRight: 12 },
  thumbnailPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    marginRight: 15,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailPlaceholderText: { fontSize: 12, color: '#1e88e5', fontWeight: '600' },
  action: { paddingHorizontal: 12, paddingVertical: 6 },
  actionText: { color: '#1e88e5' },
  actionButton: { paddingHorizontal: 8, paddingVertical: 6, marginLeft: 8, backgroundColor: 'transparent' },
  empty: { color: '#666' },
  fab: {
    position: 'absolute', right: 16, bottom: 24, width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#1e88e5', alignItems: 'center', justifyContent: 'center', elevation: 3,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 28 },
});


