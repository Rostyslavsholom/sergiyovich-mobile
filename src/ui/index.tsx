import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  AccessibilityInfo,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { BlurView } from "expo-blur";
import { router } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { useTheme } from "./theme";
import { Icon, type IconName } from "./Icon";
export { Icon, useTheme };
export const art = {
  ocean: require("../../docs/assets/ocean-blue.webp"),
  fuel: require("../../docs/assets/fuel-nozzle.webp"),
  bulb: require("../../docs/assets/bulb.webp"),
};
export function T({
  variant = "body",
  style,
  ...props
}: TextProps & {
  variant?: "body" | "title" | "heading" | "small" | "eyebrow";
}) {
  const c = useTheme();
  return (
    <Text
      {...props}
      accessibilityRole={
        variant === "title" || variant === "heading"
          ? "header"
          : props.accessibilityRole
      }
      style={[
        {
          color: c.text,
          fontFamily:
            variant === "title" || variant === "heading"
              ? "Manrope_600SemiBold"
              : "Inter_400Regular",
          fontSize: 17,
          lineHeight: 27,
        },
        variant === "title" && {
          fontSize: 32,
          lineHeight: 39,
          letterSpacing: -1.1,
        },
        variant === "heading" && {
          fontSize: 21,
          lineHeight: 28,
          letterSpacing: -0.4,
        },
        variant === "small" && { fontSize: 13, lineHeight: 20, color: c.muted },
        variant === "eyebrow" && {
          fontFamily: "Inter_500Medium",
          fontSize: 10,
          lineHeight: 17,
          letterSpacing: 1.5,
          color: c.accent,
          textTransform: "uppercase",
        },
        style,
      ]}
    />
  );
}
export function Screen({
  children,
  tabs = false,
}: {
  children: React.ReactNode;
  tabs?: boolean;
}) {
  const c = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: c.bg }}
      edges={["top", "left", "right"]}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          right: -130,
          top: -150,
          width: 360,
          height: 360,
          borderRadius: 180,
          backgroundColor: c.isDark ? "#8560C712" : "#8560C70B",
        }}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 24,
          paddingBottom: tabs ? 140 : 48,
          alignItems: "center",
          flexGrow: 1,
        }}
      >
        <View style={{ width: "100%", maxWidth: 600, gap: 22 }}>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
export function Brand() {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 9, alignItems: "center" }}>
      <Image
        source={art.bulb}
        style={{ width: 30, height: 38 }}
        accessible={false}
      />
      <T style={{ fontFamily: "Manrope_700Bold", fontSize: 15 }}>
        Сергійович <Text style={{ color: c.accent }}>знає</Text>
      </T>
    </View>
  );
}
export function Button({
  title,
  onPress,
  icon,
  variant = "primary",
  disabled = false,
  testID,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  variant?: "primary" | "secondary" | "quiet";
  disabled?: boolean;
  testID?: string;
}) {
  const c = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52,
        borderRadius: 17,
        paddingHorizontal: 18,
        paddingVertical: 13,
        backgroundColor:
          variant === "primary"
            ? c.button
            : variant === "secondary"
              ? c.surface
              : "transparent",
        borderWidth: variant === "secondary" ? 1 : 0,
        borderColor: c.border,
        opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: icon ? "space-between" : "center",
        gap: 10,
      })}
    >
      <T
        style={{
          color: variant === "primary" ? c.buttonText : c.accent,
          fontSize: 15,
          fontFamily: "Inter_500Medium",
          lineHeight: 23,
          flexShrink: 1,
        }}
      >
        {title}
      </T>
      {icon && (
        <Icon
          name={icon}
          color={variant === "primary" ? c.buttonText : c.accent}
        />
      )}
    </Pressable>
  );
}
export function IconButton({
  name,
  label,
  onPress,
  selected = false,
}: {
  name: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48,
        minWidth: 48,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: selected ? c.soft : c.surface,
        borderWidth: 1,
        borderColor: c.border,
        borderRadius: 16,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Icon name={name} color={c.accent} />
    </Pressable>
  );
}
export function Header({
  title,
  back = false,
  right,
}: {
  title?: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      {back ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            flex: 1,
          }}
        >
          <IconButton
            name="back"
            label="Назад"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/")
            }
          />
          {title && (
            <T variant="heading" style={{ fontSize: 18, flexShrink: 1 }}>
              {title}
            </T>
          )}
        </View>
      ) : title ? (
        <T variant="heading">{title}</T>
      ) : (
        <Brand />
      )}
      {right}
    </View>
  );
}
export function Card({
  children,
  style,
  onPress,
  label,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  label?: string;
}) {
  const c = useTheme();
  const css = {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    padding: 20,
    gap: 12,
    ...style,
  };
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({ ...css, opacity: pressed ? 0.8 : 1 })}
    >
      {children}
    </Pressable>
  ) : (
    <View style={css}>{children}</View>
  );
}
export function Chip({
  label,
  selected,
  onPress,
  multiple = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  multiple?: boolean;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole={multiple ? "checkbox" : "radio"}
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={{
        minHeight: 44,
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: selected ? c.accent : c.border,
        backgroundColor: selected ? c.soft : c.surface,
        justifyContent: "center",
      }}
    >
      <T
        style={{
          fontSize: 13,
          lineHeight: 20,
          color: selected ? c.accent : c.muted,
        }}
      >
        {label}
      </T>
    </Pressable>
  );
}
export function Bar({ value, label }: { value: number; label?: string }) {
  const c = useTheme();
  const amount = useSharedValue(Math.max(0, Math.min(1, value)));
  const reduced = useReducedMotion();
  useEffect(() => {
    const target = Math.max(0, Math.min(1, value));
    amount.value = reduced ? target : withTiming(target, { duration: 220 });
  }, [value, reduced, amount]);
  const fill = useAnimatedStyle(() => ({
    width: `${amount.value * 100}%` as `${number}%`,
  }));
  return (
    <View style={{ gap: 8 }}>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label || "Прогрес"}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        style={{
          height: 6,
          borderRadius: 5,
          backgroundColor: c.border,
          overflow: "hidden",
        }}
      >
        <Animated.View
          style={[
            {
              height: 6,
              borderRadius: 5,
              backgroundColor: c.accent,
            },
            fill,
          ]}
        />
      </View>
      {label && <T variant="small">{label}</T>}
    </View>
  );
}
export function Input({
  value,
  onChangeText,
  placeholder,
  label,
  numeric = false,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  label: string;
  numeric?: boolean;
}) {
  const c = useTheme();
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={c.muted}
      keyboardType={numeric ? "decimal-pad" : "default"}
      returnKeyType="done"
      style={{
        minHeight: 54,
        borderWidth: 1,
        borderColor: c.border,
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontFamily: "Inter_400Regular",
        fontSize: 17,
        color: c.text,
        backgroundColor: c.surface,
      }}
    />
  );
}
export function Empty({
  title,
  description,
  icon = "spark",
  action,
}: {
  title: string;
  description: string;
  icon?: IconName;
  action?: React.ReactNode;
}) {
  return (
    <Card style={{ alignItems: "center", paddingVertical: 34 }}>
      <Icon name={icon} size={36} />
      <T variant="heading" style={{ textAlign: "center" }}>
        {title}
      </T>
      <T variant="small" style={{ textAlign: "center" }}>
        {description}
      </T>
      {action}
    </Card>
  );
}
export function DemoNote() {
  return (
    <T variant="small" style={{ fontSize: 11, lineHeight: 18 }}>
      Прототип · демонстраційні уроки для перевірки інтерфейсу
    </T>
  );
}
export function SourceLink({ url }: { url: string }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <View>
      <Button
        title="Переглянути джерело"
        variant="quiet"
        icon="globe"
        onPress={() => {
          setFailed(false);
          Linking.openURL(url).catch(() => setFailed(true));
        }}
      />
      {failed && (
        <T variant="small" accessibilityRole="alert">
          Не вдалося відкрити посилання. Спробуйте пізніше.
        </T>
      )}
    </View>
  );
}
export function Cover({
  kind,
  height = 220,
  neutral = false,
}: {
  kind: "ocean" | "fuel" | "space" | "brain";
  height?: number;
  neutral?: boolean;
}) {
  const c = useTheme();
  if (kind === "ocean" || kind === "fuel")
    return (
      <Image
        source={art[kind]}
        contentFit="cover"
        style={{ width: "100%", height, borderRadius: 22 }}
        accessibilityLabel={
          neutral
            ? "Ілюстрація до запитання. Доступне запитання без зображення."
            : kind === "ocean"
              ? "Морська вода біля скелястого узбережжя"
              : "Ілюстративне зображення паливного пістолета"
        }
      />
    );
  return (
    <View
      style={{
        height,
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: kind === "space" ? "#201B3A" : c.soft,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {kind === "space" ? (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 340 220"
          accessible={false}
        >
          <Defs>
            <LinearGradient id="planet" x1="0" y1="0" x2="1" y2="1">
              <Stop stopColor="#B79AED" />
              <Stop offset="1" stopColor="#37305C" />
            </LinearGradient>
          </Defs>
          <Circle cx={178} cy={115} r={59} fill="url(#planet)" />
          <Ellipse
            cx={178}
            cy={115}
            rx={119}
            ry={27}
            rotation={-28}
            origin="178,115"
            stroke="#DEC4FF"
            strokeWidth={2}
            fill="none"
          />
          {[
            [38, 36],
            [285, 57],
            [76, 160],
            [278, 177],
            [162, 29],
            [318, 113],
          ].map(([x, y]) => (
            <Circle key={x} cx={x} cy={y} r={2} fill="#EAD3A0" />
          ))}
        </Svg>
      ) : (
        <Icon name="brain" size={105} color={c.accent} />
      )}
    </View>
  );
}
export function Glass({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const c = useTheme();
  const [reduceTransparency, setReduceTransparency] = useState(true);
  useEffect(() => {
    if (Platform.OS !== "ios") return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduceTransparency);
    const listener = AccessibilityInfo.addEventListener(
      "reduceTransparencyChanged",
      setReduceTransparency,
    );
    return () => listener.remove();
  }, []);
  return (
    <View
      style={[
        {
          backgroundColor:
            Platform.OS === "ios" && !reduceTransparency ? c.glass : c.surface,
          borderWidth: 1,
          borderColor: c.border,
          borderRadius: 28,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {Platform.OS === "ios" && !reduceTransparency && (
        <BlurView
          intensity={35}
          tint={c.isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      )}
      {children}
    </View>
  );
}
export function Loading() {
  const c = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.bg,
        justifyContent: "center",
        alignItems: "center",
        gap: 20,
      }}
    >
      <Brand />
      <ActivityIndicator color={c.accent} />
      <T variant="small">Готуємо маленькі відкриття…</T>
    </View>
  );
}
