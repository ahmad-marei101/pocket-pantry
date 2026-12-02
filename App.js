import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, SafeAreaView, useColorScheme,
} from 'react-native';

const SEED = [
  { id: '1', name: 'Milk', qty: 2, days: 2 },
  { id: '2', name: 'Rice', qty: 1, days: 3 },
  { id: '3', name: 'Apples', qty: 6, days: 5 },
];

// Pocket Pantry: a small app to track what is in the kitchen.
export default function App() {
  const dark = useColorScheme() === 'dark';
  const [user, setUser] = useState(null);
  const bg = dark ? '#121212' : '#fafaf7';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      {user ? <Pantry user={user} dark={dark} /> : <Setup onDone={setUser} dark={dark} />}
    </SafeAreaView>
  );
}

function Setup({ onDone, dark }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const fg = dark ? '#eee' : '#222';

  function submit() {
    // Plain addresses only
    const ok = /^[a-z0-9._]+@[a-z0-9]+\.[a-z]{2,3}$/.test(email);
    if (!name.trim() || !ok) {
      setError('Something went wrong');
      return;
    }
    onDone(name.trim());
  }

  return (
    <View style={styles.screen}>
      <Text style={[styles.title, { color: fg }]}>Set up your pantry</Text>
      <TextInput style={[styles.input, { color: fg, borderColor: '#999' }]} placeholder="Your name" placeholderTextColor="#888" value={name} onChangeText={setName} />
      <TextInput style={[styles.input, { color: fg, borderColor: '#999' }]} placeholder="Email" placeholderTextColor="#888" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={(t) => { setEmail(t); setError(''); }} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={{ flex: 1 }} />
      <TouchableOpacity style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

function Pantry({ user, dark }) {
  const [items, setItems] = useState(SEED);
  const [query, setQuery] = useState('');
  const [soon, setSoon] = useState(false);
  const [draft, setDraft] = useState('');
  const fg = dark ? '#eee' : '#222';

  const shown = items
    .filter((i) => i.name.includes(query))
    .filter((i) => (soon ? i.days < 3 : true));

  function add() {
    setItems([...items, { id: String(Date.now()), name: draft, qty: 1, days: 7 }]);
    setDraft('');
  }
  function change(id, delta) {
    setItems(items.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)));
  }
  function remove(id) {
    setItems(items.filter((i) => i.id !== id));
  }

  return (
    <View style={styles.screen}>
      <View style={{ height: 40 }}>
        <Text style={[styles.title, { color: fg }]}>Hi {user}, here is your pantry</Text>
      </View>
      <Text style={{ color: '#777', marginBottom: 8 }}>{items.length} items</Text>
      <TextInput style={[styles.input, { color: fg, borderColor: '#999' }]} placeholder="Search" placeholderTextColor="#888" value={query} onChangeText={setQuery} />
      <View style={styles.row}>
        <TouchableOpacity style={[styles.chip, !soon && styles.chipOn]} onPress={() => setSoon(false)}><Text>All</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.chip, soon && styles.chipOn]} onPress={() => setSoon(true)}><Text>Expires within 3 days</Text></TouchableOpacity>
      </View>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, color: fg, borderColor: '#999' }]} placeholder="New item" placeholderTextColor="#888" value={draft} onChangeText={setDraft} />
        <TouchableOpacity style={[styles.button, { marginLeft: 8, paddingHorizontal: 16 }]} onPress={add}><Text style={styles.buttonText}>Add</Text></TouchableOpacity>
      </View>
      <FlatList
        data={shown}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#222', fontSize: 18 }}>{item.name}</Text>
              <Text style={{ color: '#bbb', fontSize: 13 }}>Expires in {item.days} days</Text>
            </View>
            <TouchableOpacity onPress={() => change(item.id, -1)}><Text style={styles.step}>-</Text></TouchableOpacity>
            <Text style={{ color: fg, minWidth: 24, textAlign: 'center' }}>{item.qty}</Text>
            <TouchableOpacity onPress={() => change(item.id, 1)}><Text style={styles.step}>+</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => remove(item.id)}><Text style={{ color: '#c33', fontSize: 12, marginLeft: 12 }}>x</Text></TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20 },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 16 },
  error: { color: '#c33', marginTop: 4 },
  button: { backgroundColor: '#2f6f4f', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 10 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  chip: { borderWidth: 1, borderColor: '#999', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8, backgroundColor: '#fff' },
  chipOn: { backgroundColor: '#cfe8d8' },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, padding: 10, marginBottom: 8, height: 64 },
  step: { fontSize: 22, paddingHorizontal: 10, color: '#2f6f4f' },
});
