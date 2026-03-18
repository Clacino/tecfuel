/**
 * Invite Link Generator Component
 *
 * Displays and manages invite links with copy functionality
 */

import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/use-colors';
import { Copy, Share2, CheckCircle } from 'lucide-react-native';

interface InviteLinkGeneratorProps {
  inviteLink: string;
  onCopy?: () => void;
}

export function InviteLinkGenerator({ inviteLink, onCopy }: InviteLinkGeneratorProps) {
  const colors = useColors();
  const [copied, setCopied] = useState(false);

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 8,
    },
    linkContainer: {
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    link: {
      fontSize: 13,
      color: colors.primary,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    button: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
    },
    copyButton: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    copiedButton: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    shareButton: {
      backgroundColor: colors.background,
      borderColor: colors.border,
    },
    buttonText: {
      fontSize: 14,
      fontWeight: '600',
    },
    copyButtonText: {
      color: '#ffffff',
    },
    shareButtonText: {
      color: colors.foreground,
    },
  });

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(inviteLink);

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      setCopied(true);
      onCopy?.();

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  const handleShare = async () => {
    try {
      if (Platform.OS !== 'web') {
        await Share.share({
          message: `Você foi convidado para fazer parte da nossa equipe! Aceite o convite através deste link: ${inviteLink}`,
          url: inviteLink,
        });

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        await handleCopy();
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Link do Convite</Text>

      <View style={styles.linkContainer}>
        <Text style={styles.link} numberOfLines={2} ellipsizeMode="middle">
          {inviteLink}
        </Text>
      </View>

      <View style={styles.buttonsContainer}>
        <Pressable
          onPress={handleCopy}
          style={({ pressed }) => [
            styles.button,
            copied ? styles.copiedButton : styles.copyButton,
            { opacity: pressed ? 0.8 : 1 },
          ]}>
          {copied ? (
            <>
              <CheckCircle size={18} color="#ffffff" />
              <Text style={[styles.buttonText, styles.copyButtonText]}>Copiado!</Text>
            </>
          ) : (
            <>
              <Copy size={18} color="#ffffff" />
              <Text style={[styles.buttonText, styles.copyButtonText]}>Copiar</Text>
            </>
          )}
        </Pressable>

        {Platform.OS !== 'web' && (
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.button,
              styles.shareButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}>
            <Share2 size={18} color={colors.foreground} />
            <Text style={[styles.buttonText, styles.shareButtonText]}>Compartilhar</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
