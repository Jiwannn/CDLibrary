import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, StatusBar
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StorageService } from '../utils/storage';
import { calculatePenalty, isOverdue, formatDate } from '../utils/helpers';
import { colors, radius, shadow } from '../utils/theme';

export default function HomeScreen({ navigation }) {
  const [cds, setCds] = useState([]);
  const [borrowed, setBorrowed] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalBorrowed, setTotalBorrowed] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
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
  }, []);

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

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLabel}>CD LIBRARY</Text>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>🎵</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        contentContainerStyle={styles.scroll}
      >
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderColor: colors.accent + '40' }]}>
            <Text style={styles.statValue}>PHP {totalIncome.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Total Income</Text>
          </View>
          <View style={[styles.statCard, { borderColor: colors.green + '40' }]}>
            <Text style={[styles.statValue, { color: colors.green }]}>{totalBorrowed}</Text>
            <Text style={styles.statLabel}>All-time Borrows</Text>
          </View>
          <View style={[styles.statCard, { borderColor: colors.amber + '40' }]}>
            <Text style={[styles.statValue, { color: colors.amber }]}>PHP {totalCurrentPenalties.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Pending Fees</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnPrimary]}
            onPress={() => navigation.navigate('Borrow')}
            activeOpacity={0.8}
          >
            <Text style={styles.actionIcon}>📀</Text>
            <Text style={styles.actionText}>Borrow CD</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnSecondary]}
            onPress={() => navigation.navigate('Return')}
            activeOpacity={0.8}
          >
            <Text style={styles.actionIcon}>↩️</Text>
            <Text style={styles.actionText}>Return CD</Text>
          </TouchableOpacity>
        </View>

        {/* Borrowed CDs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Currently Borrowed</Text>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{activeBorrowed.length}</Text>
            </View>
          </View>

          {activeBorrowed.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>✨</Text>
              <Text style={styles.emptyText}>No CDs currently borrowed</Text>
            </View>
          ) : (
            activeBorrowed.map(item => (
              <View
                key={item.borrowId}
                style={[
                  styles.borrowCard,
                  item.overdue && styles.borrowCardOverdue,
                ]}
              >
                <View style={styles.borrowCardLeft}>
                  <View style={[styles.cdIcon, item.overdue && styles.cdIconOverdue]}>
                    <Text style={styles.cdIconText}>💿</Text>
                  </View>
                </View>
                <View style={styles.borrowCardBody}>
                  <Text style={styles.borrowTitle} numberOfLines={1}>{item.cdTitle}</Text>
                  <Text style={styles.borrowArtist}>{item.cdArtist}</Text>
                  <View style={styles.borrowMeta}>
                    <Text style={styles.metaText}>👤 {item.borrowerName}</Text>
                  </View>
                  <View style={styles.borrowDates}>
                    <Text style={styles.dateText}>Borrowed: {formatDate(item.borrowDate)}</Text>
                    <Text style={[styles.dateText, item.overdue && { color: colors.red }]}>
                      Due: {formatDate(item.dueDate)}
                    </Text>
                  </View>
                </View>
                <View style={styles.borrowCardRight}>
                  {item.overdue ? (
                    <View style={styles.penaltyBadge}>
                      <Text style={styles.penaltyLabel}>OVERDUE</Text>
                      <Text style={styles.penaltyAmount}>₱{item.penalty}</Text>
                    </View>
                  ) : (
                    <View style={styles.okBadge}>
                      <Text style={styles.okText}>ON TIME</Text>
                    </View>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Available CDs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>CD Inventory</Text>
            <View style={[styles.pill, { backgroundColor: colors.green + '22' }]}>
              <Text style={[styles.pillText, { color: colors.green }]}>{cds.length}</Text>
            </View>
          </View>

          {cds.map(cd => (
            <View key={cd.id} style={styles.cdCard}>
              <View style={styles.cdCardLeft}>
                <View style={styles.cdDisc}>
                  <Text style={{ fontSize: 22 }}>💿</Text>
                </View>
              </View>
              <View style={styles.cdCardBody}>
                <Text style={styles.cdTitle} numberOfLines={1}>{cd.title}</Text>
                <Text style={styles.cdArtistText}>{cd.artist}</Text>
              </View>
              <View style={styles.cdCardRight}>
                <View style={[
                  styles.copiesBadge,
                  cd.availableCopies === 0 && styles.copiesBadgeEmpty,
                ]}>
                  <Text style={[
                    styles.copiesNum,
                    cd.availableCopies === 0 && { color: colors.red },
                  ]}>
                    {cd.availableCopies}
                  </Text>
                  <Text style={styles.copiesLabel}>of {cd.totalCopies}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerLabel: { fontSize: 11, fontWeight: '700', color: colors.accent, letterSpacing: 2 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: 2 },
  headerBadge: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.accentDim,
    alignItems: 'center', justifyContent: 'center',
  },
  headerBadgeText: { fontSize: 22 },
  scroll: { paddingHorizontal: 20, paddingTop: 20 },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.md,
    padding: 14, borderWidth: 1, alignItems: 'center',
  },
  statValue: { fontSize: 15, fontWeight: '800', color: colors.accent, marginBottom: 4 },
  statLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600', textAlign: 'center' },

  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  actionBtn: {
    flex: 1, borderRadius: radius.md, paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8,
  },
  actionBtnPrimary: { backgroundColor: colors.accent, ...shadow.md },
  actionBtnSecondary: { backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border },
  actionIcon: { fontSize: 18 },
  actionText: { fontSize: 15, fontWeight: '700', color: colors.white },

  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  pill: {
    backgroundColor: colors.accentDim, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.accent },

  emptyCard: {
    backgroundColor: colors.card, borderRadius: radius.md,
    padding: 28, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
  },
  emptyIcon: { fontSize: 28 },
  emptyText: { color: colors.textMuted, fontSize: 14 },

  borrowCard: {
    backgroundColor: colors.card, borderRadius: radius.md, marginBottom: 12,
    flexDirection: 'row', padding: 14, borderWidth: 1, borderColor: colors.border,
    ...shadow.sm,
  },
  borrowCardOverdue: { borderColor: colors.red + '60', backgroundColor: colors.redDim },
  borrowCardLeft: { justifyContent: 'center', marginRight: 12 },
  cdIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.accentDim, alignItems: 'center', justifyContent: 'center',
  },
  cdIconOverdue: { backgroundColor: colors.redDim },
  cdIconText: { fontSize: 22 },
  borrowCardBody: { flex: 1 },
  borrowTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 2 },
  borrowArtist: { fontSize: 12, color: colors.textSecondary, marginBottom: 6 },
  borrowMeta: { flexDirection: 'row', marginBottom: 6 },
  metaText: { fontSize: 12, color: colors.textSecondary },
  borrowDates: { gap: 2 },
  dateText: { fontSize: 11, color: colors.textMuted },
  borrowCardRight: { justifyContent: 'center', alignItems: 'flex-end', marginLeft: 8 },
  penaltyBadge: {
    backgroundColor: colors.redDim, borderRadius: radius.sm,
    padding: 8, alignItems: 'center', borderWidth: 1, borderColor: colors.red + '40',
  },
  penaltyLabel: { fontSize: 9, fontWeight: '800', color: colors.red, letterSpacing: 1 },
  penaltyAmount: { fontSize: 16, fontWeight: '800', color: colors.red },
  okBadge: {
    backgroundColor: colors.greenDim, borderRadius: radius.sm,
    paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: colors.green + '40',
  },
  okText: { fontSize: 10, fontWeight: '800', color: colors.green, letterSpacing: 0.5 },

  cdCard: {
    backgroundColor: colors.card, borderRadius: radius.md, marginBottom: 10,
    flexDirection: 'row', padding: 14, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center',
  },
  cdCardLeft: { marginRight: 12 },
  cdDisc: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.surfaceElevated, alignItems: 'center', justifyContent: 'center',
  },
  cdCardBody: { flex: 1 },
  cdTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 3 },
  cdArtistText: { fontSize: 12, color: colors.textSecondary },
  cdCardRight: { alignItems: 'center', marginLeft: 8 },
  copiesBadge: {
    backgroundColor: colors.greenDim, borderRadius: radius.sm,
    paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center',
    borderWidth: 1, borderColor: colors.green + '40',
  },
  copiesBadgeEmpty: { backgroundColor: colors.redDim, borderColor: colors.red + '40' },
  copiesNum: { fontSize: 18, fontWeight: '800', color: colors.green },
  copiesLabel: { fontSize: 10, color: colors.textSecondary },
});
