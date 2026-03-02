import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../hooks/useSettings';
import type { Colors } from '../theme/colors';
import type { Country, PageSize } from '../hooks/useSettings';

// ---------------------------------------------------------------------------
// Segmented control
// ---------------------------------------------------------------------------

type SegmentOption = { label: string; value: string };

function SegmentedControl({
  options,
  selected,
  onSelect,
}: {
  options: SegmentOption[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  const { colors } = useSettings();
  const last = options.length - 1;

  return (
    <View style={segStyles.row}>
      {options.map((opt, i) => {
        const active = opt.value === selected;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onSelect(opt.value)}
            activeOpacity={0.7}
            style={[
              segStyles.segment,
              {
                borderColor: colors.accent,
                backgroundColor: active ? colors.accent : colors.surface,
                // Collapse shared edge between neighbours
                borderRightWidth: i < last ? 0 : 1,
                // Round only the outer ends
                borderTopLeftRadius: i === 0 ? 9 : 0,
                borderBottomLeftRadius: i === 0 ? 9 : 0,
                borderTopRightRadius: i === last ? 9 : 0,
                borderBottomRightRadius: i === last ? 9 : 0,
              },
            ]}
          >
            <Text
              style={[
                segStyles.label,
                { color: active ? colors.accentText : colors.accent },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const segStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

const COUNTRY_OPTIONS: SegmentOption[] = [
  { label: 'US', value: 'us' },
  { label: 'UK', value: 'gb' },
  { label: 'CA', value: 'ca' },
  { label: 'AU', value: 'au' },
];

const PAGE_SIZE_OPTIONS: SegmentOption[] = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '30', value: '30' },
];

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function SettingsScreen() {
  const { settings, colors, updateSettings } = useSettings();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Settings</Text>

      {/* ── Country ──────────────────────────────────────────────────────── */}
      <Text style={styles.sectionLabel}>Headline Country</Text>
      <View style={styles.card}>
        <SegmentedControl
          options={COUNTRY_OPTIONS}
          selected={settings.country}
          onSelect={v => updateSettings({ country: v as Country })}
        />
      </View>

      {/* ── Articles per page ─────────────────────────────────────────────── */}
      <Text style={styles.sectionLabel}>Articles per Page</Text>
      <View style={styles.card}>
        <SegmentedControl
          options={PAGE_SIZE_OPTIONS}
          selected={String(settings.pageSize)}
          onSelect={v => updateSettings({ pageSize: Number(v) as PageSize })}
        />
      </View>

      {/* ── Appearance ────────────────────────────────────────────────────── */}
      <Text style={styles.sectionLabel}>Appearance</Text>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Dark Mode</Text>
          <Switch
            value={settings.darkMode}
            onValueChange={v => updateSettings({ darkMode: v })}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.surface}
            ios_backgroundColor={colors.border}
          />
        </View>
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    screenTitle: {
      fontSize: 34,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 28,
      letterSpacing: 0.3,
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.textMuted,
      letterSpacing: 0.9,
      textTransform: 'uppercase',
      marginBottom: 8,
      marginTop: 4,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      marginBottom: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.07,
      shadowRadius: 4,
      elevation: 2,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    settingLabel: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.text,
    },
  });
}
