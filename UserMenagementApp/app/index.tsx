import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { setUsers, addUser, updateUser, deleteUser, User } from '../redux/usersSlice';

export default function UsersPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const users = useSelector((s: RootState) => s.users.list);

  const [search, setSearch] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [editUserId, setEditUserId] = useState<number | null>(null);

  
  useEffect(() => {
    if (!users || users.length === 0) {
      fetch('https://jsonplaceholder.typicode.com/users')
        .then(res => res.json())
        .then(data => dispatch(setUsers(data)))
        .catch(err => console.error(err));
    }
  }, [dispatch]);

  
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddOrSave = () => {
    if (!nameInput.trim() || !emailInput.trim()) {
      Alert.alert('Validation', 'Name and Email are required');
      return;
    }

    if (editUserId) {
      const orig = users.find(u => u.id === editUserId);
      if (!orig) {
        Alert.alert('Error', 'Original user not found');
        return;
      }
      const updated: User = { ...orig, name: nameInput.trim(), email: emailInput.trim() };
      dispatch(updateUser(updated));
      setEditUserId(null);
      setNameInput('');
      setEmailInput('');
      return;
    }

   
    const nextId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser: User = {
      id: nextId,
      name: nameInput.trim(),
      email: emailInput.trim(),
      company: { name: 'N/A' },
      address: { street: '', suite: '', city: '', zipcode: '' },
      phone: '',
      website: '',
    };
    dispatch(addUser(newUser));
    setNameInput('');
    setEmailInput('');
  };

  const startEdit = (u: User) => {
    setEditUserId(u.id);
    setNameInput(u.name);
    setEmailInput(u.email);
  };

  const confirmDelete = (id: number) => {
    Alert.alert('Delete', 'Are you sure you want to delete this user?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteUser(id)) },
    ]);
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.userRow}>
      <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push(`/${item.id}`)}>
        <Text style={styles.name}>{item.name}</Text>
        <Text>{item.email}</Text>
        <Text>{item.company?.name}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#f0ad4e' }]} onPress={() => startEdit(item)}>
        <Text style={styles.smallBtnText}>Edit</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#d9534f' }]} onPress={() => confirmDelete(item.id)}>
        <Text style={styles.smallBtnText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>User Management</Text>

      <TextInput
        placeholder="Name"
        value={nameInput}
        onChangeText={setNameInput}
        style={styles.input}
      />
      <TextInput
        placeholder="Email"
        value={emailInput}
        onChangeText={setEmailInput}
        style={styles.input}
        keyboardType="email-address"
      />
      <TouchableOpacity style={styles.primaryBtn} onPress={handleAddOrSave}>
        <Text style={styles.primaryBtnText}>{editUserId ? 'Save Changes' : 'Add User'}</Text>
      </TouchableOpacity>

      <TextInput
        placeholder="Search by name or email"
        value={search}
        onChangeText={setSearch}
        style={styles.input}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginBottom: 10 },
  primaryBtn: { backgroundColor: '#007bff', padding: 12, borderRadius: 8, marginBottom: 12 },
  primaryBtnText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  userRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee' },
  name: { fontWeight: '700' },
  smallBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 6, marginLeft: 8 },
  smallBtnText: { color: '#fff', fontWeight: '600' },
});
