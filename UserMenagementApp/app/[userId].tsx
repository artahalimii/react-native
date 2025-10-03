import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { updateUser, deleteUser, addUser, User } from '../redux/usersSlice';

export default function UserDetailsPage() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const dispatch = useDispatch();
  const reduxUsers = useSelector((s: RootState) => s.users.list);
  const [user, setUser] = useState<User | null>(null);


  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');

  useEffect(() => {
    if (!userId) return;

    const idNum = Number(userId);
    const local = reduxUsers.find(u => u.id === idNum);
    if (local) {
      setUser(local);
      setName(local.name ?? '');
      setEmail(local.email ?? '');
      setPhone(local.phone ?? '');
      setWebsite(local.website ?? '');
    } else {
      
      fetch(`https://jsonplaceholder.typicode.com/users/${idNum}`)
        .then(res => res.json())
        .then(data => {
          setUser(data);
          setName(data.name ?? '');
          setEmail(data.email ?? '');
          setPhone(data.phone ?? '');
          setWebsite(data.website ?? '');
        })
        .catch(err => console.error(err));
    }
  }, [userId, reduxUsers]);

  if (!user) return <Text style={{ padding: 20 }}>Loading...</Text>;

  const isLocal = reduxUsers.some(u => u.id === user.id);

  const handleSave = () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Validation', 'Name and Email required');
      return;
    }

    const updated: User = {
      ...user,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      website: website.trim(),
    };

    if (isLocal) {
      dispatch(updateUser(updated));
      setUser(updated);
      Alert.alert('Saved', 'User updated');
    } else {
      dispatch(addUser(updated));
      Alert.alert('Added locally', 'This user is now editable locally');
    }
  };

  const handleDelete = () => {
    if (!isLocal) {
      Alert.alert('Not local', 'This user is not stored locally. You can add it first then delete.');
      return;
    }
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          dispatch(deleteUser(user.id));
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>User Details</Text>

      <Text style={styles.label}>Name</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />

      <Text style={styles.label}>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" />

      <Text style={styles.label}>Phone</Text>
      <TextInput value={phone} onChangeText={setPhone} style={styles.input} keyboardType="phone-pad" />

      <Text style={styles.label}>Website</Text>
      <TextInput value={website} onChangeText={setWebsite} style={styles.input} />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>{isLocal ? 'Save Changes' : 'Add Locally & Edit'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>Delete User</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  heading: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  label: { marginTop: 8, color: '#444' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginTop: 6 },
  saveBtn: { backgroundColor: '#007bff', padding: 12, borderRadius: 8, marginTop: 16 },
  saveBtnText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  deleteBtn: { backgroundColor: '#d9534f', padding: 12, borderRadius: 8, marginTop: 12 },
  deleteBtnText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
});
