import { View, Text, TextInput, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import { Picker } from '@react-native-picker/picker';
import { formatCEP, validateCEP, brazilianStates } from '@/lib/validators/brazilian-docs';
import { fetchAddressByCEP, AddressData } from '@/lib/services/viacep';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface AddressFormProps {
  value: AddressData;
  onChange: (data: AddressData) => void;
  editable?: boolean;
}

export function AddressForm({ value, onChange, editable = true }: AddressFormProps) {
  const colors = useColors();
  const [searchingCEP, setSearchingCEP] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);

  const handleCEPChange = async (cep: string) => {
    const formatted = formatCEP(cep);
    onChange({ ...value, cep: formatted });
    setCepError(null);

    const digits = cep.replace(/\D/g, '');
    if (digits.length === 8) {
      setSearchingCEP(true);
      const address = await fetchAddressByCEP(digits);
      setSearchingCEP(false);

      if (address) {
        onChange({
          cep: formatted,
          endereco: address.endereco,
          bairro: address.bairro,
          cidade: address.cidade,
          estado: address.estado,
        });
      } else {
        setCepError('CEP não encontrado');
      }
    }
  };

  const styles = StyleSheet.create({
    container: {
      gap: 16,
    },
    fieldContainer: {
      gap: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
    },
    requiredMark: {
      color: '#FF3B30',
    },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      color: colors.foreground,
    },
    inputError: {
      borderColor: '#FF3B30',
    },
    inputDisabled: {
      opacity: 0.5,
    },
    picker: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      color: colors.foreground,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    flex1: {
      flex: 1,
    },
    flex2: {
      flex: 2,
    },
    cepContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    cepInput: {
      flex: 1,
    },
    errorText: {
      fontSize: 12,
      color: '#FF3B30',
      marginTop: 4,
    },
    helpText: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          CEP <Text style={styles.requiredMark}>*</Text>
        </Text>
        <View style={styles.cepContainer}>
          <TextInput
            style={[
              styles.input,
              styles.cepInput,
              cepError && styles.inputError,
              !editable && styles.inputDisabled,
            ]}
            value={value.cep}
            onChangeText={handleCEPChange}
            placeholder="00000-000"
            keyboardType="numeric"
            maxLength={9}
            editable={editable}
          />
          {searchingCEP && <ActivityIndicator size="small" color={colors.primary} />}
        </View>
        {cepError && <Text style={styles.errorText}>{cepError}</Text>}
        {!cepError && validateCEP(value.cep) && (
          <Text style={styles.helpText}>Endereço encontrado automaticamente</Text>
        )}
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Endereço <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={[styles.input, !editable && styles.inputDisabled]}
          value={value.endereco}
          onChangeText={(text) => onChange({ ...value, endereco: text })}
          placeholder="Rua, Avenida, etc."
          editable={editable}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.fieldContainer, styles.flex1]}>
          <Text style={styles.label}>Número</Text>
          <TextInput
            style={[styles.input, !editable && styles.inputDisabled]}
            value={value.numero}
            onChangeText={(text) => onChange({ ...value, numero: text })}
            placeholder="123"
            keyboardType="numeric"
            editable={editable}
          />
        </View>

        <View style={[styles.fieldContainer, styles.flex2]}>
          <Text style={styles.label}>Complemento</Text>
          <TextInput
            style={[styles.input, !editable && styles.inputDisabled]}
            value={value.complemento}
            onChangeText={(text) => onChange({ ...value, complemento: text })}
            placeholder="Apto, Sala, etc."
            editable={editable}
          />
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Bairro <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={[styles.input, !editable && styles.inputDisabled]}
          value={value.bairro}
          onChangeText={(text) => onChange({ ...value, bairro: text })}
          placeholder="Nome do bairro"
          editable={editable}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.fieldContainer, styles.flex2]}>
          <Text style={styles.label}>
            Cidade <Text style={styles.requiredMark}>*</Text>
          </Text>
          <TextInput
            style={[styles.input, !editable && styles.inputDisabled]}
            value={value.cidade}
            onChangeText={(text) => onChange({ ...value, cidade: text })}
            placeholder="Nome da cidade"
            editable={editable}
          />
        </View>

        <View style={[styles.fieldContainer, styles.flex1]}>
          <Text style={styles.label}>
            Estado <Text style={styles.requiredMark}>*</Text>
          </Text>
          <Picker
            style={[styles.picker, !editable && styles.inputDisabled]}
            selectedValue={value.estado}
            onValueChange={(itemValue) => onChange({ ...value, estado: itemValue })}
            enabled={editable}
          >
            <Picker.Item label="Selecione" value="" />
            {brazilianStates.map((state) => (
              <Picker.Item key={state.value} label={state.label} value={state.value} />
            ))}
          </Picker>
        </View>
      </View>
    </View>
  );
}
