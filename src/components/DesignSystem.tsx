import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  View,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Image,
  Dimensions,
  Animated,
  StyleProp,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// ==========================================
// 1. BUTTON
// ==========================================
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { colors } = useTheme();

  const getStyles = () => {
    let buttonBg = colors.primary;
    let textColor = '#FFFFFF';
    let borderWidth = 0;
    let borderColor = 'transparent';

    if (variant === 'secondary') {
      buttonBg = colors.secondary;
      textColor = '#1F2937';
    } else if (variant === 'outline') {
      buttonBg = 'transparent';
      textColor = colors.primary;
      borderWidth = 1.5;
      borderColor = colors.primary;
    } else if (variant === 'text') {
      buttonBg = 'transparent';
      textColor = colors.primary;
    }

    if (disabled) {
      buttonBg = variant === 'outline' || variant === 'text' ? 'transparent' : colors.border;
      textColor = colors.textSecondary;
      if (variant === 'outline') {
        borderColor = colors.border;
      }
    }

    return { buttonBg, textColor, borderWidth, borderColor };
  };

  const { buttonBg, textColor, borderWidth, borderColor } = getStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: buttonBg,
          borderWidth,
          borderColor,
          borderRadius: 8,
        },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.buttonText, { color: textColor }, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

// ==========================================
// 2. INPUT & SEARCH BAR
// ==========================================
interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  error?: string;
  style?: StyleProp<ViewStyle>;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  label?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  error,
  style,
  keyboardType = 'default',
  label,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.inputContainer, style]}>
      {label && <Text style={[styles.inputLabel, { color: colors.text }]}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: error ? colors.error : colors.border,
            backgroundColor: colors.surface,
          },
        ]}
        accessibilityLabel={accessibilityLabel || label || placeholder}
        accessibilityHint={accessibilityHint}
      />
      {error && <Text style={[styles.inputError, { color: colors.error }]}>{error}</Text>}
    </View>
  );
};

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search...',
  onClear,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.searchBarContainer, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>
      <Text style={[styles.searchIcon, { color: colors.textSecondary }]}>🔍</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        style={[styles.searchInput, { color: colors.text }]}
        accessibilityLabel="Search input field"
        accessibilityHint="Type to search entries"
      />
      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => {
            onChangeText('');
            if (onClear) onClear();
          }}
          accessibilityLabel="Clear search text"
        >
          <Text style={{ color: colors.textSecondary, fontSize: 16, paddingHorizontal: 6 }}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

// ==========================================
// 3. CARD
// ==========================================
interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const Card: React.FC<CardProps> = ({ children, onPress, style }) => {
  const { colors, isDark } = useTheme();

  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    <CardComponent
      {...(onPress ? { onPress, activeOpacity: 0.95 } : {})}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: isDark ? 1 : 0,
          ...colors.cardShadow,
        },
        style,
      ]}
    >
      {children}
    </CardComponent>
  );
};

// ==========================================
// 4. CHIP / FILTER CHIP
// ==========================================
interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const Chip: React.FC<ChipProps> = ({ label, selected = false, onPress, style }) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={!onPress}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
        style,
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
    >
      <Text style={[styles.chipText, { color: selected ? '#FFFFFF' : colors.text }]}>{label}</Text>
    </TouchableOpacity>
  );
};

// ==========================================
// 5. LOADING / EMPTY / ERROR STATES
// ==========================================
export const LoadingState: React.FC = () => {
  const { colors } = useTheme();
  return (
    <View style={styles.stateContainer}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.stateText, { color: colors.textSecondary }]}>Loading information...</Text>
    </View>
  );
};

interface EmptyStateProps {
  title?: string;
  message?: string;
  style?: StyleProp<ViewStyle>;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No results found',
  message = 'Try modifying your search or filters to find what you are looking for.',
  style,
}) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.stateContainer, style]}>
      <Text style={{ fontSize: 48, marginBottom: 12 }}>🍃</Text>
      <Text style={[styles.stateTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.stateSubtitle, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
};

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'A network error occurred. Please try again.',
  onRetry,
}) => {
  const { colors } = useTheme();
  return (
    <View style={styles.stateContainer}>
      <Text style={{ fontSize: 48, marginBottom: 12 }}>⚠️</Text>
      <Text style={[styles.stateTitle, { color: colors.text }]}>Oops! Connection Error</Text>
      <Text style={[styles.stateSubtitle, { color: colors.textSecondary }]}>{message}</Text>
      {onRetry && (
        <Button title="Retry" onPress={onRetry} variant="outline" style={{ marginTop: 12, paddingHorizontal: 24 }} />
      )}
    </View>
  );
};

// ==========================================
// 6. AVATAR & BADGE
// ==========================================
interface AvatarProps {
  source?: string;
  name: string;
  size?: number;
  style?: ViewStyle;
}

export const Avatar: React.FC<AvatarProps> = ({ source, name, size = 50, style }) => {
  const { colors } = useTheme();
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.primaryLight,
        },
        style,
      ]}
    >
      {source ? (
        <Image source={{ uri: source }} style={{ width: size, height: size, borderRadius: size / 2 }} />
      ) : (
        <Text style={[styles.avatarText, { color: colors.primary, fontSize: size * 0.4 }]}>{initials}</Text>
      )}
    </View>
  );
};

interface BadgeProps {
  count?: number;
  text?: string;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({ count, text, style }) => {
  const { colors } = useTheme();
  const displayVal = count !== undefined ? (count > 99 ? '99+' : count) : text;

  if (count === 0) return null;

  return (
    <View style={[styles.badge, { backgroundColor: colors.error }, style]}>
      <Text style={styles.badgeText}>{displayVal}</Text>
    </View>
  );
};

// ==========================================
// 7. SKELETON PLACEHOLDER
// ==========================================
export const Skeleton: React.FC<{ style?: ViewStyle }> = ({ style }) => {
  const { colors } = useTheme();
  const animatedValue = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.8,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          backgroundColor: colors.border,
          opacity: animatedValue,
        },
        style,
      ]}
    />
  );
};

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  button: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    flexDirection: 'row',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  inputError: {
    fontSize: 12,
    marginTop: 4,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginVertical: 10,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    padding: 0,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  stateText: {
    marginTop: 12,
    fontSize: 15,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarText: {
    fontWeight: 'bold',
  },
  badge: {
    position: 'absolute',
    right: -6,
    top: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  skeleton: {
    borderRadius: 8,
  },
});
