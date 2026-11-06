/**
 * Screen 3.3 — Budgets Tab
 * DESIGN.md §6.1, §6.2:
 * - Category budgets with progress bars (height 8, radius999)
 * - 8px vertical accent bar in canonical category colour
 * - Market & bills list removed per user instruction
 */
import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  StatusBar,
  Modal,
  TextInput,
} from 'react-native'
import { Plus, X } from 'lucide-react-native'
import { colors, categoryColours, fontFamilies } from '../../theme/tokens'
import { Money } from '../../components/Money'

const INITIAL_BUDGET_CATEGORIES = [
  {
    id: 'b-1',
    name: 'Food & Groceries',
    categoryToken: 'catGreen' as const,
    spentKobo: 4520000, // ₦45,200
    allocatedKobo: 8000000, // ₦80,000
  },
  {
    id: 'b-2',
    name: 'Eating Out & Snacks',
    categoryToken: 'catOchre' as const,
    spentKobo: 2840000, // ₦28,400
    allocatedKobo: 3500000, // ₦35,000
  },
  {
    id: 'b-3',
    name: 'Electricity & Generator Fuel',
    categoryToken: 'catTeal' as const,
    spentKobo: 3200000, // ₦32,000
    allocatedKobo: 5000000, // ₦50,000
  },
  {
    id: 'b-4',
    name: 'Airtime & Internet',
    categoryToken: 'catSlate' as const,
    spentKobo: 1440000, // ₦14,400
    allocatedKobo: 2000000, // ₦20,000
  },
  {
    id: 'b-5',
    name: 'Family & Black Tax',
    categoryToken: 'catClay' as const,
    spentKobo: 1250000, // ₦12,500
    allocatedKobo: 1500000, // ₦15,000
  },
]

export default function BudgetsScreen() {
  const [categories, setCategories] = useState(INITIAL_BUDGET_CATEGORIES)
  const [modalVisible, setModalVisible] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatLimit, setNewCatLimit] = useState('')

  const handleAddCategory = () => {
    const limitNaira = parseInt(newCatLimit.replace(/[^0-9]/g, ''), 10)
    if (!newCatName.trim() || !limitNaira) return
    setCategories((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        name: newCatName.trim(),
        categoryToken: 'catGreen',
        spentKobo: 0,
        allocatedKobo: limitNaira * 100,
      },
    ])
    setNewCatName('')
    setNewCatLimit('')
    setModalVisible(false)
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.screenTitle}>Budgets</Text>
            <Text style={styles.screenSubtitle}>
              Nov 2026 · ₦80,000 left of ₦200,000
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Plus size={16} color={colors.onBrandPrimary} strokeWidth={2.3} />
            <Text style={styles.addButtonText}>Add Limit</Text>
          </Pressable>
        </View>

        {/* Category Budget Cards */}
        <Text style={styles.sectionHeading}>Category limits</Text>

        {categories.map((item) => {
          const percent = Math.round(
            (item.spentKobo / Math.max(item.allocatedKobo, 1)) * 100
          )
          const catColor = categoryColours[item.categoryToken]

          return (
            <View key={item.id} style={styles.budgetCard}>
              {/* 8px vertical accent bar in canonical category colour */}
              <View
                style={[
                  styles.accentBar,
                  { backgroundColor: catColor },
                ]}
              />

              <View style={styles.cardMain}>
                <View style={styles.cardHeader}>
                  <Text style={styles.categoryName}>{item.name}</Text>
                  <Text
                    style={[
                      styles.percentLabel,
                      percent >= 85 && { color: colors.brandPrimaryText },
                    ]}
                  >
                    {percent}%
                  </Text>
                </View>

                {/* Progress bar */}
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor:
                          percent >= 85
                            ? colors.brandPrimary
                            : colors.brandSecondary,
                        width: `${Math.min(percent, 100)}%`,
                      },
                    ]}
                  />
                </View>

                <View style={styles.amountsRow}>
                  <Text style={styles.spentLabel}>
                    Spent:{' '}
                    <Money
                      amount={item.spentKobo}
                      isKobo={true}
                      style={styles.moneyBold}
                    />
                  </Text>
                  <Text style={styles.limitLabel}>
                    of{' '}
                    <Money
                      amount={item.allocatedKobo}
                      isKobo={true}
                      style={styles.moneyMuted}
                    />
                  </Text>
                </View>
              </View>
            </View>
          )
        })}
      </ScrollView>

      {/* Add Category Limit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New category limit</Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <X size={20} color={colors.secondaryText} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>CATEGORY NAME</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Ajo / Thrift, Healthcare"
              placeholderTextColor={colors.secondaryText}
              value={newCatName}
              onChangeText={setNewCatName}
            />

            <Text style={styles.modalLabel}>MONTHLY LIMIT (₦)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 25000"
              placeholderTextColor={colors.secondaryText}
              keyboardType="numeric"
              value={newCatLimit}
              onChangeText={setNewCatLimit}
            />

            <Pressable
              style={styles.modalPrimaryBtn}
              onPress={handleAddCategory}
            >
              <Text style={styles.modalPrimaryBtnText}>Save limit</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  screenTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.primaryText,
  },
  screenSubtitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.secondaryText,
    marginTop: 2,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    height: 38,
    borderRadius: 999,
    backgroundColor: colors.brandPrimary,
  },
  addButtonText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
    color: colors.onBrandPrimary,
  },
  sectionHeading: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryText,
    marginBottom: 10,
  },
  budgetCard: {
    flexDirection: 'row',
    backgroundColor: colors.cardBackground,
    borderColor: colors.separator,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  accentBar: {
    width: 8,
  },
  cardMain: {
    flex: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryName: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.primaryText,
  },
  percentLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: colors.secondaryText,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.separator,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  spentLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.secondaryText,
  },
  limitLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: colors.secondaryText,
  },
  moneyBold: {
    color: colors.primaryText,
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
  },
  moneyMuted: {
    color: colors.secondaryText,
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 32, 26, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.cardBackground,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: fontFamilies.serifSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primaryText,
  },
  modalLabel: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.secondaryText,
    marginTop: 4,
  },
  modalInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 14,
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    color: colors.primaryText,
    backgroundColor: colors.background,
  },
  modalPrimaryBtn: {
    marginTop: 6,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 15,
    color: colors.onBrandPrimary,
  },
})
