import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CAMPUS_PRESETS } from '../constants/presets';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { triggerLightHaptic } from '../services/haptics';

interface PresetChipsProps {
  selectedValue: string;
  onSelect: (presetLabel: string) => void;
  title?: string;
  disabledValue?: string;
}

export function PresetChips({
  selectedValue,
  onSelect,
  title,
  disabledValue,
}: PresetChipsProps) {
  const { theme } = useTheme();
  const normalizedSelected = selectedValue.trim().toLowerCase();
  const normalizedDisabled = disabledValue?.trim().toLowerCase();

  return (
    <View style={styles.wrapper}>
      {title ? (
        <Text style={[styles.title, { color: theme.colors.textSecondary }]}>
          {title}
        </Text>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="handled"
      >
        {CAMPUS_PRESETS.map((preset) => {
          const isSelected = normalizedSelected === preset.label.toLowerCase();
          const isDisabled =
            Boolean(normalizedDisabled) &&
            normalizedDisabled === preset.label.toLowerCase();

          return (
            <Pressable
              key={preset.id}
              onPress={() => {
                if (isDisabled) {
                  return;
                }
                void triggerLightHaptic();
                onSelect(preset.label);
              }}
              disabled={isDisabled}
              accessibilityRole="button"
              accessibilityLabel={`Select ${preset.label}`}
              accessibilityState={{ selected: isSelected, disabled: isDisabled }}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? theme.colors.chipActiveBg
                    : theme.colors.chipBg,
                  borderColor: isSelected
                    ? theme.colors.chipActiveBg
                    : theme.colors.border,
                  opacity: isDisabled ? 0.45 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <Ionicons
                name={preset.icon as keyof typeof Ionicons.glyphMap}
                size={14}
                color={isSelected ? theme.colors.chipActiveText : theme.colors.chipText}
                style={styles.chipIcon}
              />
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isSelected
                      ? theme.colors.chipActiveText
                      : theme.colors.chipText,
                  },
                ]}
              >
                {preset.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  row: {
    paddingRight: 8,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET - 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
  },
  chipIcon: {
    marginRight: 5,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
