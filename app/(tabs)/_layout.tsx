import React from "react";
import { Pressable, View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Glass, Icon, T, useTheme } from "../../src/ui";
import type { IconName } from "../../src/ui/Icon";
const items: { name: string; label: string; icon: IconName }[] = [
  { name: "index", label: "Сьогодні", icon: "sun" },
  { name: "discover", label: "Цікаве", icon: "spark" },
  { name: "games", label: "Ігри", icon: "game" },
  { name: "knowledge", label: "Знання", icon: "book" },
  { name: "progress", label: "Прогрес", icon: "chart" },
];
function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        bottom: Math.max(insets.bottom, 12),
        alignItems: "center",
      }}
    >
      <Glass
        style={{
          width: "100%",
          maxWidth: 620,
          flexDirection: "row",
          padding: 5,
        }}
      >
        {items.map((item) => {
          const index = state.routes.findIndex((x) => x.name === item.name);
          const selected = state.index === index;
          return (
            <Pressable
              key={item.name}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => {
                const route = state.routes[index];
                const e = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!selected && !e.defaultPrevented) navigateToTab(route.key);
              }}
              style={{
                flex: 1,
                minHeight: 62,
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                borderRadius: 23,
                backgroundColor: selected ? c.soft : "transparent",
              }}
            >
              <Icon
                name={item.icon}
                size={22}
                color={selected ? c.accent : c.muted}
              />
              <T
                style={{
                  fontSize: 10,
                  lineHeight: 15,
                  color: selected ? c.accent : c.muted,
                }}
              >
                {item.label}
              </T>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}
export default function TabLayout() {
  return (
    <Tabs
      tabBar={(p) => <TabBar {...p} />}
      screenOptions={{ headerShown: false }}
    >
      {items.map((x) => (
        <Tabs.Screen key={x.name} name={x.name} options={{ title: x.label }} />
      ))}
    </Tabs>
  );
}
