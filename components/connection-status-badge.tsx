import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { IconSymbol } from './ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import type { SyncStatus } from '@/lib/supabase-cache';

interface ConnectionStatusBadgeProps {
  status: SyncStatus;
  lastSyncTime: number | null;
  onRetryPress?: () => void;
  compact?: boolean;
}

export function ConnectionStatusBadge({
  status,
  lastSyncTime,
  onRetryPress,
  compact = false,
}: ConnectionStatusBadgeProps) {
  const colors = useColors();

  const getStatusConfig = () => {
    switch (status) {
      case 'online':
        return {
          label: 'Online',
          icon: 'checkmark.circle.fill' as const,
          color: colors.success,
          backgroundColor: colors.success + '15',
        };
      case 'offline':
        return {
          label: 'Offline',
          icon: 'wifi.slash' as const,
          color: colors.warning,
          backgroundColor: colors.warning + '15',
        };
      case 'syncing':
        return {
          label: 'Sincronizando',
          icon: 'arrow.triangle.2.circlepath' as const,
          color: colors.primary,
          backgroundColor: colors.primary + '15',
        };
      case 'error':
        return {
          label: 'Erro',
          icon: 'exclamationmark.triangle.fill' as const,
          color: colors.destructive,
          backgroundColor: colors.destructive + '15',
        };
    }
  };

  const config = getStatusConfig();

  const formatLastSync = () => {
    if (!lastSyncTime) return null;
    const now = Date.now();
    const diff = now - lastSyncTime;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d atrás`;
    if (hours > 0) return `${hours}h atrás`;
    if (minutes > 0) return `${minutes}m atrás`;
    return 'agora';
  };

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: config.backgroundColor,
      paddingHorizontal: compact ? 8 : 12,
      paddingVertical: compact ? 4 : 6,
      borderRadius: compact ? 12 : 16,
      gap: 6,
    },
    label: {
      fontSize: compact ? 11 : 13,
      fontWeight: '600',
      color: config.color,
    },
    lastSync: {
      fontSize: compact ? 10 : 11,
      color: colors.muted,
      marginLeft: 4,
    },
  });

  if (compact) {
    return (
      <View style={styles.container}>
        <IconSymbol name={config.icon} size={compact ? 12 : 14} color={config.color} />
      </View>
    );
  }

  const content = (
    <View style={styles.container}>
      <IconSymbol name={config.icon} size={14} color={config.color} />
      <Text style={styles.label}>{config.label}</Text>
      {lastSyncTime && status === 'offline' && (
        <Text style={styles.lastSync}>({formatLastSync()})</Text>
      )}
    </View>
  );

  if (status === 'offline' || status === 'error') {
    return (
      <TouchableOpacity onPress={onRetryPress} disabled={!onRetryPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}
