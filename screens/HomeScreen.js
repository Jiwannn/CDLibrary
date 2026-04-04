import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StorageService } from '../utils/storage';
import { calculatePenalty, isOverdue, formatDate } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [cds, setCds] = useState([]);
  const [borrowed, setBorrowed] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalBorrowed, setTotalBorrowed] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    StorageService.setUserId(user.uid);
    const [cdsData, borrowedData, income, total] = await Promise.all([
      StorageService.getCDs(),
      StorageService.getBorrowed(),
      StorageService.getTotalIncome(),
      StorageService.getTotalBorrowed(),
    ]);
    setCds(cdsData);
    setBorrowed(borrowedData);
    setTotalIncome(income);
    setTotalBorrowed(total);
  }, [user]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const activeBorrowed = borrowed.map(b => ({
    ...b,
    penalty: calculatePenalty(b.dueDate),
    overdue: isOverdue(b.dueDate),
  }));

  const totalCurrentPenalties = activeBorrowed.reduce((sum, b) => sum + b.penalty, 0);
  const styles = getStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>CD LIBRARY</Text>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={toggleTheme} style={styles.iconBtn}>
            <Text style={styles.iconText}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={logout} style={styles.iconBtn}>
            <Text style={styles.iconText}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderColor: theme.accent + '40' }]}>
            <Text style={styles.statValue}>PHP {totalIncome.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Total Income</Text>
          </View>
          <View style={[styles.statCard, { borderColor: theme.green + '40' }]}>
            <Text style={[styles.statValue, { color: theme.green }]}>{totalBorrowed}</Text>
            <Text style={styles.statLabel}>All-time Borrows</Text>
          </View>
          <View style={[styles.statCard, { borderColor: theme.amber + '40' }]}>
            <Text style={[styles.statValue, { color: theme.amber }]}>PHP {totalCurrentPenalties.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Pending Fees</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnPrimary]} onPress={() => navigation.navigate('Borrow')}>
            <Text style={styles.actionIcon}>📀</Text>
            <Text style={styles.actionText}>Borrow CD</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnSecondary]} onPress={() => navigation.navigate('Return')}>
            <Text style={styles.actionIcon}>↩️</Text>
            <Text style={styles.actionText}>Return CD</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Currently Borrowed</Text>
            <View style={styles.pill}><Text style={styles.pillText}>{activeBorrowed.length}</Text></View>
          </View>
          {activeBorrowed.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyIcon}>✨</Text><Text style={styles.emptyText}>No CDs borrowed</Text></View>
          ) : (
            activeBorrowed.map(item => (
              <View key={item.borrowId} style={[styles.borrowCard, item.overdue && styles.borrowCardOverdue]}>
                <View style={styles.borrowCardLeft}><View style={[styles.cdIcon, item.overdue && styles.cdIconOverdue]}><Text style={styles.cdIconText}>💿</Text></View></View>
                <View style={styles.borrowCardBody}>
                  <Text style={styles.borrowTitle}>{item.cdTitle}</Text>
                  <Text style={styles.borrowArtist}>{item.cdArtist}</Text>
                  <Text style={styles.metaText}>👤 {item.borrowerName}</Text>
                  <Text style={styles.dateText}>Borrowed: {formatDate(item.borrowDate)}</Text>
                  <Text style={[styles.dateText, item.overdue && { color: theme.red }]}>Due: {formatDate(item.dueDate)}</Text>
                </View>
                <View style={styles.borrowCardRight}>
                  {item.overdue ? <View style={styles.penaltyBadge}><Text style={styles.penaltyLabel}>OVERDUE</Text><Text style={styles.penaltyAmount}>₱{item.penalty}</Text></View> : <View style={styles.okBadge}><Text style={styles.okText}>ON TIME</Text></View>}
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>CD Inventory</Text><View style={[styles.pill, { backgroundColor: theme.green + '22' }]}><Text style={[styles.pillText, { color: theme.green }]}>{cds.length}</Text></View></View>
          {cds.map(cd => (
            <View key={cd.id} style={styles.cdCard}>
              <View style={styles.cdCardLeft}><View style={styles.cdDisc}><Text style={{ fontSize: 22 }}>💿</Text></View></View>
              <View style={styles.cdCardBody}><Text style={styles.cdTitle}>{cd.title}</Text><Text style={styles.cdArtistText}>{cd.artist}</Text></View>
              <View style={styles.cdCardRight}><View style={[styles.copiesBadge, cd.availableCopies === 0 && styles.copiesBadgeEmpty]}><Text style={[styles.copiesNum, cd.availableCopies === 0 && { color: theme.red }]}>{cd.availableCopies}</Text><Text style={styles.copiesLabel}>of {cd.totalCopies}</Text></View></View>
            </View>
          ))}
        </View>
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.border },
  headerLabel: { fontSize: 11, fontWeight: '700', color: theme.accent, letterSpacing: 2 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: theme.text, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 12 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border },
  iconText: { fontSize: 20 },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: theme.card, borderRadius: 14, padding: 14, borderWidth: 1, alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '800', color: theme.accent, marginBottom: 4 },
  statLabel: { fontSize: 10, color: theme.textSecondary, fontWeight: '600', textAlign: 'center' },
  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  actionBtn: { flex: 1, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  actionBtnPrimary: { backgroundColor: theme.accent, shadowColor: theme.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 6 },
  actionBtnSecondary: { backgroundColor: theme.surfaceElevated, borderWidth: 1, borderColor: theme.border },
  actionIcon: { fontSize: 18 },
  actionText: { fontSize: 15, fontWeight: '700', color: theme.white },
  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: theme.text },
  pill: { backgroundColor: theme.accentDim, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontSize: 12, fontWeight: '700', color: theme.accent },
  emptyCard: { backgroundColor: theme.card, borderRadius: 14, padding: 28, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: theme.border, borderStyle: 'dashed' },
  emptyIcon: { fontSize: 28 },
  emptyText: { color: theme.textMuted, fontSize: 14 },
  borrowCard: { backgroundColor: theme.card, borderRadius: 14, marginBottom: 12, flexDirection: 'row', padding: 14, borderWidth: 1, borderColor: theme.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  borrowCardOverdue: { borderColor: theme.red + '60', backgroundColor: theme.redDim },
  borrowCardLeft: { justifyContent: 'center', marginRight: 12 },
  cdIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.accentDim, alignItems: 'center', justifyContent: 'center' },
  cdIconOverdue: { backgroundColor: theme.redDim },
  cdIconText: { fontSize: 22 },
  borrowCardBody: { flex: 1 },
  borrowTitle: { fontSize: 15, fontWeight: '700', color: theme.text, marginBottom: 2 },
  borrowArtist: { fontSize: 12, color: theme.textSecondary, marginBottom: 4 },
  metaText: { fontSize: 12, color: theme.textSecondary, marginBottom: 4 },
  dateText: { fontSize: 11, color: theme.textMuted },
  borrowCardRight: { justifyContent: 'center', alignItems: 'flex-end', marginLeft: 8 },
  penaltyBadge: { backgroundColor: theme.redDim, borderRadius: 8, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: theme.red + '40' },
  penaltyLabel: { fontSize: 9, fontWeight: '800', color: theme.red, letterSpacing: 1 },
  penaltyAmount: { fontSize: 16, fontWeight: '800', color: theme.red },
  okBadge: { backgroundColor: theme.greenDim, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: theme.green + '40' },
  okText: { fontSize: 10, fontWeight: '800', color: theme.green, letterSpacing: 0.5 },
  cdCard: { backgroundColor: theme.card, borderRadius: 14, marginBottom: 10, flexDirection: 'row', padding: 14, borderWidth: 1, borderColor: theme.border, alignItems: 'center' },
  cdCardLeft: { marginRight: 12 },
  cdDisc: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' },
  cdCardBody: { flex: 1 },
  cdTitle: { fontSize: 14, fontWeight: '700', color: theme.text, marginBottom: 3 },
  cdArtistText: { fontSize: 12, color: theme.textSecondary },
  cdCardRight: { alignItems: 'center', marginLeft: 8 },
  copiesBadge: { backgroundColor: theme.greenDim, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', borderWidth: 1, borderColor: theme.green + '40' },
  copiesBadgeEmpty: { backgroundColor: theme.redDim, borderColor: theme.red + '40' },
  copiesNum: { fontSize: 18, fontWeight: '800', color: theme.green },
  copiesLabel: { fontSize: 10, color: theme.textSecondary },
});