import React from "react";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useStore } from "../state/store";
import { worlds } from "../data/worlds";
import { Icon, T, useTheme } from "./index";
export const atlasArt = {
  observatory: require("../../assets/pixel-atlas/observatory.webp"),
  worlds: require("../../assets/pixel-atlas/worlds.webp"),
  guide: require("../../assets/pixel-atlas/guide.webp"),
};
export function AtlasScene({ height = 210 }: { height?: number }) {
  const c = useTheme();
  return (
    <View
      style={{
        borderRadius: 18,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: c.border,
        backgroundColor: "#080F24",
      }}
    >
      <Image
        source={atlasArt.observatory}
        contentFit="cover"
        style={{ width: "100%", height }}
        accessibilityLabel="Піксельна обсерваторія: телескоп, нічне море й теплий ліхтарик-провідник"
      />
    </View>
  );
}
export function Companion({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  const { progress } = useStore();
  if (progress.guideEnabled === false) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 8,
      }}
    >
      <Image
        source={atlasArt.guide}
        style={{ width: 68, height: 68 }}
        contentFit="contain"
        accessible={false}
      />
      <View style={{ flex: 1, gap: 3 }}>
        <T variant="eyebrow" style={{ color: c.gold }}>
          Ліхтарик підказує
        </T>
        <T variant="small">{children}</T>
      </View>
    </View>
  );
}
export function WorldMap({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const c = useTheme();
  return (
    <View
      style={{
        aspectRatio: 1.5,
        backgroundColor: "#080F24",
        borderColor: c.border,
        borderWidth: 1,
        borderRadius: 18,
        overflow: "hidden",
      }}
    >
      <Image
        source={atlasArt.worlds}
        style={{ position: "absolute", width: "100%", height: "100%" }}
        accessible={false}
      />
      {worlds.map((world, i) => (
        <Pressable
          key={world.id}
          accessibilityRole="radio"
          accessibilityLabel={`Світ: ${world.title}`}
          accessibilityState={{ checked: selected === world.id }}
          aria-checked={selected === world.id}
          onPress={() => onSelect(world.id)}
          style={{
            position: "absolute",
            left: i === 0 ? "3%" : i === 1 ? "54%" : "25%",
            top: i === 2 ? "73%" : "32%",
            width: i === 2 ? "50%" : "43%",
            minHeight: 48,
            borderRadius: 12,
            paddingHorizontal: 4,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: selected === world.id ? "#F2BF63" : "#4E5578",
            backgroundColor: "#101A33EF",
          }}
        >
          <T
            style={{
              color: selected === world.id ? "#F2BF63" : "#F6EBD7",
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            {world.label}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
export function WorldBadge({ category }: { category: string }) {
  const c = useTheme();
  const world = worlds.find((x) => x.categories.includes(category));
  return (
    <View
      style={{
        width: 54,
        height: 58,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: c.border,
        backgroundColor: c.secondary,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={world?.icon || "spark"} size={28} color={c.gold} />
    </View>
  );
}
