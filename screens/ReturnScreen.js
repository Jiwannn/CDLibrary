import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, StatusBar
} from 'react-native';
import { StorageService } from '../utils/storage';
import { calculatePenalty, isOverdue, formatDate, getDaysOverdue } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import { PENALTY_PER_DAY } from '../data/initialCDs';

export default function ReturnScreen({ navigation }) {
  const { theme } = useTheme();
  const [borrowed, setBorrowed] = useState([]);

  useEffect(() => {
    loadBorrowed();
  }, []);

  const loadBorrowed = async () => {
    const data = await StorageService.getBorrowed();
    setBorrowed(data);
  };

  const handleReturn = async (item) => {
    const penalty = calculatePenalty(item.dueDate);
    const overdue = isOverdue(item.dueDate);
    const daysLate = getDaysOverdue(item.dueDate);

    const message = overdue
      ? `Returning "${item.cdTitle}" borrowed by ${item.borrowerName}.\n\n⚠️ ${daysLate} day${daysLate !== 1 ? 's' : ''} overdue\nPenalty: PHP ${penalty.toFixed(2)} (₱${PENALTY_PER_DAY}/day)`
      : `Returning "${item.cdTitle}" borrowed by ${item.borrowerName}.\n\n✅ Returned on time — no penalty!`;

    Alert.alert(
      overdue ? '⚠️ Overdue Return' : '✅ Return CD',
      message,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: overdue ? `Confirm (₱${penalty})` : 'Confirm Return',
          style: overdue ? 'destructive' : 'default',
          onPress: () => processReturn(item, penalty),
        },
      ]
    );
  };

  const processReturn = async (item, penalty) => {
    try {
      const [allCDs, allBorrowed, totalIncome] = await Promise.all([
        StorageService.getCDs(),
        StorageService.getBorrowed(),
        StorageService.getTotalIncome(),
      ]);

      const updatedCDs = allCDs.map(cd =>
        cd.id === item.cdId
          ? { ...cd, availableCopies: cd.availableCopies + 1 }
          : cd
      );

      const updatedBorrowed = allBorrowed.filter(b => b.borrowId !== item.borrowId);
      const newIncome = totalIncome + penalty;

      await Promise.all([
        StorageService.saveCDs(updatedCDs),
        StorageService.saveBorrowed(updatedBorrowed),
        StorageService.saveTotalIncome(newIncome),
      ]);

      setBorrowed(updatedBorrowed);

      const successMsg = penalty > 0
        ? `CD returned! Penalty collected: PHP ${penalty.toFixed(2)}`
        : `CD returned on time! No penalty charged.`;

      Alert.alert('Returned!', successMsg, [
        { text: 'Done', onPress: () => { if (updatedBorrowed.length === 0) navigation.goBack(); } }
      ]);
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const activeBorrowed = borrowed.map(b => ({
    ...b,
    penalty: calculatePenalty(b.dueDate),
    overdue: isOverdue(b.dueDate),
    daysLate: getDaysOverdue(b.dueDate),
  }));

  const styles = getStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.bg} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerLabel}>SELECT TO RETURN</Text>
          <Text style={styles.headerTitle}>Return CD</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {activeBorrowed.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No CDs Borrowed</Text>
            <Text style={styles.emptySubtitle}>There are no CDs currently borrowed.</Text>
            <TouchableOpacity style={styles.goBackBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.goBackText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.hint}>Tap a record to process the return. Penalty applies for overdue CDs.</Text>

            {/* Overdue section */}
            {activeBorrowed.filter(b => b.overdue).length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionBadge}>⚠️ OVERDUE</Text>
                </View>
                {activeBorrowed.filter(b => b.overdue).map(item => (
                  <ReturnCard key={item.borrowId} item={item} onReturn={handleReturn} theme={theme} />
                ))}
              </View>
            )}

            {/* On-time section */}
            {activeBorrowed.filter(b => !b.overdue).length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionBadge, { color: theme.green }]}>✅ ON TIME</Text>
                </View>
                {activeBorrowed.filter(b => !b.overdue).map(item => (
                  <ReturnCard key={item.borrowId} item={item} onReturn={handleReturn} theme={theme} />
                ))}
              </View>
            )}
          </>
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

// Helper component for each return card
function ReturnCard({ item, onReturn, theme }) {
  const styles = getCardStyles(theme);
  return (
    <TouchableOpacity style={[styles.card, item.overdue && styles.cardOverdue]} onPress={() => onReturn(item)} activeOpacity={0.8}>
      <View style={styles.cardTop}>
        <View style={[styles.discWrap, item.overdue && styles.discWrapOverdue]}>
          <Text style={{ fontSize: 22 }}>💿</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.cdTitle}</Text>
          <Text style={styles.cardArtist}>{item.cdArtist}</Text>
          <Text style={styles.cardBorrower}>👤 {item.borrowerName}</Text>
        </View>
        <View style={styles.cardMeta}>
          {item.overdue ? (
            <View style={styles.penaltyBox}>
              <Text style={styles.penaltyAmt}>₱{item.penalty}</Text>
              <Text style={styles.penaltyDays}>{item.daysLate}d late</Text>
            </View>
          ) : (
            <View style={styles.freeBox}>
              <Text style={styles.freeText}>FREE</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.datesRow}>
        <View style={styles.dateChip}>
          <Text style={styles.dateChipLabel}>Borrowed</Text>
          <Text style={styles.dateChipValue}>{formatDate(item.borrowDate)}</Text>
        </View>
        <Text style={styles.dateSeparator}>→</Text>
        <View style={[styles.dateChip, item.overdue && styles.dateChipOverdue]}>
          <Text style={[styles.dateChipLabel, item.overdue && { color: theme.red }]}>Due Date</Text>
          <Text style={[styles.dateChipValue, item.overdue && { color: theme.red }]}>{formatDate(item.dueDate)}</Text>
        </View>
      </View>
      <View style={styles.returnHint}>
        <Text style={styles.returnHintText}>Tap to return →</Text>
      </View>
    </TouchableOpacity>
  );
}

// Styles for the main screen
const getStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: theme.border,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: theme.border,
  },
  backIcon: { fontSize: 20, color: theme.text },
  headerLabel: { fontSize: 11, fontWeight: '700', color: theme.accent, letterSpacing: 2 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: theme.text, marginTop: 2 },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  hint: { fontSize: 13, color: theme.textSecondary, marginBottom: 20, lineHeight: 18 },
  section: { marginBottom: 24 },
  sectionHeader: { marginBottom: 12 },
  sectionBadge: { fontSize: 12, fontWeight: '800', color: theme.amber, letterSpacing: 1.5 },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyIcon: { fontSize: 56, marginBottom: 8 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: theme.text },
  emptySubtitle: { fontSize: 14, color: theme.textSecondary, textAlign: 'center' },
  goBackBtn: { marginTop: 16, backgroundColor: theme.accent, borderRadius: 14, paddingHorizontal: 28, paddingVertical: 14 },
  goBackText: { fontSize: 15, fontWeight: '700', color: theme.white },
});

// Styles for each return card
const getCardStyles = (theme) => StyleSheet.create({
  card: {
    backgroundColor: theme.card, borderRadius: 20, marginBottom: 14,
    padding: 16, borderWidth: 1, borderColor: theme.border,
  },
  cardOverdue: { borderColor: theme.red + '50', backgroundColor: theme.redDim },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  discWrap: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: theme.accentDim, alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  discWrapOverdue: { backgroundColor: theme.redDim },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: theme.text, marginBottom: 2 },
  cardArtist: { fontSize: 12, color: theme.textSecondary, marginBottom: 4 },
  cardBorrower: { fontSize: 13, color: theme.textSecondary },
  cardMeta: { alignItems: 'center' },
  penaltyBox: {
    backgroundColor: theme.redDim, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center',
    borderWidth: 1, borderColor: theme.red + '40',
  },
  penaltyAmt: { fontSize: 18, fontWeight: '800', color: theme.red },
  penaltyDays: { fontSize: 10, color: theme.red + 'CC' },
  freeBox: {
    backgroundColor: theme.greenDim, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: theme.green + '40',
  },
  freeText: { fontSize: 12, fontWeight: '800', color: theme.green, letterSpacing: 1 },
  datesRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: theme.surfaceElevated, borderRadius: 8,
    padding: 12, marginBottom: 10,
  },
  dateChip: { flex: 1 },
  dateChipOverdue: {},
  dateChipLabel: { fontSize: 10, color: theme.textMuted, fontWeight: '600', letterSpacing: 0.5, marginBottom: 2 },
  dateChipValue: { fontSize: 13, color: theme.textSecondary, fontWeight: '600' },
  dateSeparator: { fontSize: 16, color: theme.textMuted },
  returnHint: { alignItems: 'flex-end' },
  returnHintText: { fontSize: 12, color: theme.accentLight, fontWeight: '600' },
});