import React, { useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  View,
  Text,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function FloatingMenuButton({
  position = "left", // "left" | "right"
  iconName = "menu",
  iconColor = "#fff",
  bgColor = "#21a02c",
  style,
  // menuItems: [{ key, label, icon, onPress }]
  menuItems = [],
}) {
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);

  const size = width > 400 ? 60 : 56;
  const offset = width > 400 ? 30 : 24;

  const posStyle = position === "right" ? { right: offset } : { left: offset };
  const menuPosStyle =
    position === "right"
      ? { right: offset, bottom: offset + size + 10 }
      : { left: offset, bottom: offset + size + 10 };

  const handleItemPress = (cb) => {
    setOpen(false);
    requestAnimationFrame(() => cb?.());
  };

  return (
    <>
      {open && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setOpen(false)}
        />
      )}

      {open && (
        <View style={[styles.menuCard, menuPosStyle]}>
          {menuItems.length === 0 ? (
            <Text style={styles.menuEmpty}>No actions</Text>
          ) : (
            menuItems.map((it) => (
              <TouchableOpacity
                key={it.key}
                style={styles.menuItem}
                onPress={() => handleItemPress(it.onPress)}
                activeOpacity={0.8}
              >
                {it.icon ? (
                  <MaterialIcons
                    name={it.icon}
                    size={20}
                    color="#222"
                    style={{ marginRight: 10 }}
                  />
                ) : null}
                <Text style={styles.menuLabel}>{it.label}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.btn,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            bottom: offset,
            backgroundColor: bgColor,
            ...posStyle,
          },
          style,
        ]}
        onPress={() => setOpen((v) => !v)}
        activeOpacity={0.85}
        accessibilityLabel="Floating menu button"
      >
        <MaterialIcons
          name={iconName}
          size={width > 400 ? 28 : 26}
          color={iconColor}
        />
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  btn: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 20,
  },
  menuCard: {
    position: "absolute",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingVertical: 8,
    minWidth: 160,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 10,
    zIndex: 30,
  },
  menuItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  menuLabel: {
    color: "#111",
    fontSize: 15,
    fontWeight: "600",
  },
  menuEmpty: {
    color: "#777",
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
