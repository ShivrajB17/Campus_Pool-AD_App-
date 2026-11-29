import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { MIN_TOUCH_TARGET } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onClear?: () => void;
  rightElement?: React.ReactNode;
}

export function FormInput({
  label,
  error,
  helperText,
  leftIcon,
  onClear,
  rightElement,
  value,
  style,
  multiline,
  ...rest
}: FormInputProps) {
  const { theme } = useTheme();
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.label,
          { color: theme.colors.text, marginBottom: theme.spacing.xs },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.colors.surface,
            borderColor: hasError ? theme.colors.danger : theme.colors.border,
            borderRadius: theme.radii.md,
            minHeight: multiline ? 88 : MIN_TOUCH_TARGET,
            alignItems: multiline ? 'flex-start' : 'center',
          },
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={hasError ? theme.colors.danger : theme.colors.textMuted}
            style={[styles.leftIcon, multiline ? styles.multilineIcon : undefined]}
          />
        ) : null}
        <TextInput
          value={value}
          multiline={multiline}
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel={label}
          style={[
            styles.input,
            {
              color: theme.colors.text,
              paddingTop: multiline ? 12 : 10,
              paddingBottom: multiline ? 12 : 10,
            },
            style,
          ]}
          {...rest}
        />
        {onClear && value ? (
          <Pressable
            onPress={onClear}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
            style={styles.clearButton}
          >
            <Ionicons name="close-circle" size={18} color={theme.colors.textMuted} />
          </Pressable>
        ) : null}
        {rightElement}
      </View>
      {hasError ? (
        <Text
          style={[styles.errorText, { color: theme.colors.danger }]}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: theme.colors.textMuted }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  leftIcon: {
    marginRight: 8,
  },
  multilineIcon: {
    marginTop: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    minHeight: MIN_TOUCH_TARGET,
  },
  clearButton: {
    minWidth: 32,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  helperText: {
    marginTop: 4,
    fontSize: 12,
  },
});
