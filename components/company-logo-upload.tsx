import { View, Text, Pressable, Image, StyleSheet, Alert, Platform } from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';

interface CompanyLogoUploadProps {
  currentLogoUrl?: string;
  onUpload: (uri: string) => Promise<boolean>;
  onRemove?: () => Promise<boolean>;
}

export function CompanyLogoUpload({ currentLogoUrl, onUpload, onRemove }: CompanyLogoUploadProps) {
  const colors = useColors();
  const [uploading, setUploading] = useState(false);
  const [localUri, setLocalUri] = useState<string | undefined>(currentLogoUrl);

  const pickImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permissão negada', 'Precisamos de permissão para acessar suas fotos.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setLocalUri(uri);

        setUploading(true);
        const success = await onUpload(uri);
        setUploading(false);

        if (!success) {
          Alert.alert('Erro', 'Não foi possível fazer upload do logo');
          setLocalUri(currentLogoUrl);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Erro', 'Erro ao selecionar imagem');
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!onRemove) return;

    Alert.alert(
      'Remover Logo',
      'Tem certeza que deseja remover o logo da empresa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            setUploading(true);
            const success = await onRemove();
            setUploading(false);

            if (success) {
              setLocalUri(undefined);
            } else {
              Alert.alert('Erro', 'Não foi possível remover o logo');
            }
          },
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      gap: 16,
    },
    logoContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    logo: {
      width: '100%',
      height: '100%',
    },
    placeholderIcon: {
      opacity: 0.3,
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: 12,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
    },
    uploadButton: {
      backgroundColor: colors.primary + '20',
      borderColor: colors.primary,
    },
    removeButton: {
      backgroundColor: '#FF3B3020',
      borderColor: '#FF3B30',
    },
    buttonText: {
      fontSize: 14,
      fontWeight: '500',
    },
    uploadButtonText: {
      color: colors.primary,
    },
    removeButtonText: {
      color: '#FF3B30',
    },
    uploadingText: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 8,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        {localUri ? (
          <Image source={{ uri: localUri }} style={styles.logo} />
        ) : (
          <IconSymbol
            name="building.2"
            size={48}
            color={colors.muted}
            style={styles.placeholderIcon}
          />
        )}
      </View>

      <View style={styles.buttonsContainer}>
        <Pressable
          onPress={pickImage}
          disabled={uploading}
          style={({ pressed }) => [
            styles.button,
            styles.uploadButton,
            { opacity: pressed || uploading ? 0.7 : 1 },
          ]}
        >
          <IconSymbol name="photo" size={16} color={colors.primary} />
          <Text style={[styles.buttonText, styles.uploadButtonText]}>
            {localUri ? 'Alterar' : 'Adicionar'}
          </Text>
        </Pressable>

        {localUri && onRemove && (
          <Pressable
            onPress={handleRemove}
            disabled={uploading}
            style={({ pressed }) => [
              styles.button,
              styles.removeButton,
              { opacity: pressed || uploading ? 0.7 : 1 },
            ]}
          >
            <IconSymbol name="trash" size={16} color="#FF3B30" />
            <Text style={[styles.buttonText, styles.removeButtonText]}>Remover</Text>
          </Pressable>
        )}
      </View>

      {uploading && <Text style={styles.uploadingText}>Processando...</Text>}
    </View>
  );
}
