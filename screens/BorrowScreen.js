import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, Modal, KeyboardAvoidingView, Platform, StatusBar
} from 'react-native';
import { StorageService } from '../utils/storage';
import { getDueDate, generateId } from '../utils/helpers';
import { colors, radius, shadow } from '../utils/theme';

export default function BorrowScreen({ navigation }) {
  const [cds, setCds] = useState([]);
  const [selectedCD, setSelectedCD] = useState(null);
  const [borrowerName, setBorrowerName] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCDs();
  }, []);

  const loadCDs = async () => {
    const data = await StorageService.getCDs();
    setCds(data);
  };

  const handleSelectCD = (cd) => {
    if (cd.availableCopies === 0) {
      Alert.alert('CD Not Available', 'All copies of this CD are currently borrowed.', [{ text: 'OK' }]);
      return;
    }
    setSelectedCD(cd);
    setBorrowerName('');
    setModalVisible(true);
  };

  const handleBorrow = async () => {
    if (!borrowerName.trim()) {
      Alert.alert('Missing Info', 'Please enter the borrower\'s name.');
      return;
    }

    setLoading(true);
    try {
      const [allCDs, borrowed, totalBorrowed] = await Promise.all([
        StorageService.getCDs(),
        StorageService.getBorrowed(),
        StorageService.getTotalBorrowed(),
      ]);

      const updatedCDs = allCDs.map(cd =>
        cd.id === selectedCD.id
          ? { ...cd, availableCopies: cd.availableCopies - 1 }
          : cd
      );

      const borrowDate = new Date().toISOString();
      const dueDate = getDueDate(borrowDate).toISOString();

      const newBorrow = {
        borrowId: generateId(),
        cdId: selectedCD.id,
        cdTitle: selectedCD.title,
        cdArtist: selectedCD.artist,
        borrowerName: borrowerName.trim(),
        borrowDate,
        dueDate,
      };

      await Promise.all([
        StorageService.saveCDs(updatedCDs),
        StorageService.saveBorrowed([...borrowed, newBorrow]),
        StorageService.saveTotalBorrowed(totalBorrowed + 1),
      ]);

      setCds(updatedCDs);
      setModalVisible(false);
      setBorrowerName('');
      setSelectedCD(null);

      Alert.alert(
        '✅ Borrowed Successfully!',
        `"${selectedCD.title}" borrowed by ${borrowerName.trim()}.\nDue: ${new Date(dueDate).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}`,
        [{ text: 'Great!', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerLabel}>SELECT A CD</Text>
          <Text style={styles.headerTitle}>Borrow</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <Text style={styles.hint}>Tap a CD to borrow it. Greyed out CDs have no copies available.</Text>

        {cds.map(cd => {
          const unavailable = cd.availableCopies === 0;
          return (
            <TouchableOpacity
              key={cd.id}
              style={[styles.cdCard, unavailable && styles.cdCardUnavailable]}
              onPress={() => handleSelectCD(cd)}
              activeOpacity={0.75}
            >
              <View style={[styles.discWrap, unavailable && styles.discWrapUnavailable]}>
                <Text style={styles.discEmoji}>💿</Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={[styles.cdTitle, unavailable && styles.textMuted]}>{cd.title}</Text>
                <Text style={[styles.cdArtist, unavailable && { color: colors.textMuted }]}>{cd.artist}</Text>
              </View>
              <View style={styles.cardRight}>
                {unavailable ? (
                  <View style={styles.unavailableBadge}>
                    <Text style={styles.unavailableText}>NONE</Text>
                  </View>
                ) : (
                  <View style={styles.availableBadge}>
                    <Text style={styles.availableNum}>{cd.availableCopies}</Text>
                    <Text style={styles.availableLabel}>avail.</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Borrow Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity style={styles.modalBackdrop} onPress={() => setModalVisible(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Borrow CD</Text>

            {selectedCD && (
              <View style={styles.selectedCDCard}>
                <Text style={styles.selectedIcon}>💿</Text>
                <View>
                  <Text style={styles.selectedTitle}>{selectedCD.title}</Text>
                  <Text style={styles.selectedArtist}>{selectedCD.artist}</Text>
                  <Text style={styles.selectedCopies}>{selectedCD.availableCopies} cop{selectedCD.availableCopies !== 1 ? 'ies' : 'y'} available</Text>
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>BORROWER NAME</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter full name..."
                placeholderTextColor={colors.textMuted}
                value={borrowerName}
                onChangeText={setBorrowerName}
                autoFocus
              />
            </View>

            <View style={styles.dueDateInfo}>
              <Text style={styles.dueDateIcon}>📅</Text>
              <Text style={styles.dueDateText}>Due date: 7 days from today</Text>
            </View>

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, loading && styles.confirmBtnDisabled]}
                onPress={handleBorrow}
                disabled={loading}
              >
                <Text style={styles.confirmText}>{loading ? 'Processing...' : 'Confirm Borrow'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  backIcon: { fontSize: 20, color: colors.text },
  headerLabel: { fontSize: 11, fontWeight: '700', color: colors.accent, letterSpacing: 2 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: 2 },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  hint: { fontSize: 13, color: colors.textSecondary, marginBottom: 18, lineHeight: 18 },

  cdCard: {
    backgroundColor: colors.card, borderRadius: radius.md, marginBottom: 10,
    flexDirection: 'row', padding: 14, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', ...shadow.sm,
  },
  cdCardUnavailable: { opacity: 0.45 },
  discWrap: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.accentDim, alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  discWrapUnavailable: { backgroundColor: colors.surfaceElevated },
  discEmoji: { fontSize: 24 },
  cardBody: { flex: 1 },
  cdTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 3 },
  cdArtist: { fontSize: 12, color: colors.textSecondary },
  textMuted: { color: colors.textMuted },
  cardRight: { alignItems: 'center', marginLeft: 10 },
  availableBadge: {
    backgroundColor: colors.greenDim, borderRadius: radius.sm,
    paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: colors.green + '40',
  },
  availableNum: { fontSize: 20, fontWeight: '800', color: colors.green },
  availableLabel: { fontSize: 10, color: colors.green + 'AA' },
  unavailableBadge: {
    backgroundColor: colors.redDim, borderRadius: radius.sm,
    paddingHorizontal: 10, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: colors.red + '40',
  },
  unavailableText: { fontSize: 11, fontWeight: '800', color: colors.red, letterSpacing: 1 },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)' },
  modalSheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 36,
    borderTopWidth: 1, borderColor: colors.border,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: colors.border, alignSelf: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 18 },
  selectedCDCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.accentDim, borderRadius: radius.md,
    padding: 14, marginBottom: 20, borderWidth: 1, borderColor: colors.accent + '40',
  },
  selectedIcon: { fontSize: 32 },
  selectedTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  selectedArtist: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  selectedCopies: { fontSize: 12, color: colors.accentLight, marginTop: 4 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 11, fontWeight: '700', color: colors.accent, letterSpacing: 1.5, marginBottom: 8 },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md, padding: 14,
    fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border,
  },
  dueDateInfo: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surfaceElevated, borderRadius: radius.sm,
    padding: 12, marginBottom: 24,
  },
  dueDateIcon: { fontSize: 16 },
  dueDateText: { fontSize: 13, color: colors.textSecondary },
  modalBtns: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1, backgroundColor: colors.surfaceElevated, borderRadius: radius.md,
    padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  cancelText: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
  confirmBtn: {
    flex: 2, backgroundColor: colors.accent, borderRadius: radius.md,
    padding: 16, alignItems: 'center', ...shadow.md,
  },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmText: { fontSize: 15, fontWeight: '700', color: colors.white },
});
