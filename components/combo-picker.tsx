import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  StyleSheet,
} from "react-native";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface ComboPickerProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
  placeholder?: string;
  allowCustomValue?: boolean;
  style?: any;
  required?: boolean;
  onBlur?: () => void;
}

export function ComboPicker({
  label,
  value,
  onValueChange,
  options,
  placeholder = "Selecione ou digite",
  allowCustomValue = true,
  style,
  required = false,
  onBlur,
}: ComboPickerProps) {
  const colors = useColors();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [internalOptions, setInternalOptions] = useState(options);

  // Atualiza as opções internas quando as opções externas mudam
  React.useEffect(() => {
    setInternalOptions(options);
  }, [options]);

  const styles = StyleSheet.create({
    container: {
      gap: 8,
    },
    label: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
    },
    required: {
      color: colors.destructive,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    input: {
      flex: 1,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: colors.foreground,
    },
    pickerButton: {
      backgroundColor: colors.primary,
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    modalContent: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: "80%",
    },
    modalHeader: {
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.foreground,
    },
    closeButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.muted + "20",
      alignItems: "center",
      justifyContent: "center",
    },
    searchContainer: {
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    searchInput: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 12,
      fontSize: 16,
      color: colors.foreground,
    },
    optionsList: {
      padding: 8,
    },
    optionButton: {
      padding: 16,
      borderRadius: 12,
      marginVertical: 4,
    },
    optionButtonActive: {
      backgroundColor: colors.primary + "20",
    },
    optionText: {
      fontSize: 16,
      color: colors.foreground,
    },
    optionTextActive: {
      color: colors.primary,
      fontWeight: "600",
    },
    emptyText: {
      textAlign: "center",
      padding: 32,
      fontSize: 16,
      color: colors.muted,
    },
  });

  const filteredOptions = internalOptions.filter((option) =>
    option.label.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleOptionSelect = (optionValue: string) => {
    onValueChange(optionValue);
    setIsModalVisible(false);
    setSearchText("");
  };

  const displayValue =
    internalOptions.find((opt) => opt.value === value)?.label || value;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>

      <View style={styles.inputContainer}>
        {allowCustomValue ? (
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={onValueChange}
            onBlur={onBlur}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
          />
        ) : (
          <Pressable
            style={styles.input}
            onPress={() => setIsModalVisible(true)}
          >
            <Text
              style={{
                color: value ? colors.foreground : colors.muted,
                fontSize: 16,
              }}
            >
              {displayValue || placeholder}
            </Text>
          </Pressable>
        )}

        <Pressable
          style={styles.pickerButton}
          onPress={() => setIsModalVisible(true)}
        >
          <IconSymbol name="list.bullet" size={24} color="#ffffff" />
        </Pressable>
      </View>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsModalVisible(false)}
        >
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar {label}</Text>
              <Pressable
                style={styles.closeButton}
                onPress={() => setIsModalVisible(false)}
              >
                <IconSymbol name="xmark" size={18} color={colors.muted} />
              </Pressable>
            </View>

            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Buscar..."
                placeholderTextColor={colors.muted}
              />
            </View>

            <ScrollView
              style={styles.optionsList}
              key={`scrollview-${internalOptions.length}-${searchText}`}
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    style={[
                      styles.optionButton,
                      value === option.value && styles.optionButtonActive,
                    ]}
                    onPress={() => handleOptionSelect(option.value)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        value === option.value && styles.optionTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))
              ) : (
                <Text style={styles.emptyText}>
                  Nenhuma opção encontrada
                </Text>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
