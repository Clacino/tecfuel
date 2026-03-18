/**
 * Invite History Screen
 *
 * Shows all invites sent by the company with status and actions
 */

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Platform,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useCustomAuth } from '@/hooks/use-custom-auth';
import {
  getCompanyInvites,
  cancelInvite,
  resendInvite,
  generateInviteLink,
  type InviteWithDetails,
} from '@/lib/invite-service';
import { Mail, Clock, CheckCircle, XCircle, Copy, RotateCw, Trash2 } from 'lucide-react-native';

export default function InviteHistoryScreen() {
  const router = useRouter();
  const colors = useColors();
  const { company } = useCustomAuth();

  const [invites, setInvites] = useState<InviteWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted' | 'expired'>('all');

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 24,
    },
    backButton: {
      width: 28,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    spacer: {
      width: 28,
    },
    filterContainer: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    filterButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    filterButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterButtonText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
    },
    filterButtonTextActive: {
      color: '#ffffff',
    },
    inviteCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inviteHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    inviteInfo: {
      flex: 1,
    },
    inviteEmail: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 4,
    },
    inviteRole: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statusBadgePending: {
      backgroundColor: colors.warning + '20',
    },
    statusBadgeAccepted: {
      backgroundColor: colors.success + '20',
    },
    statusBadgeExpired: {
      backgroundColor: colors.error + '20',
    },
    statusText: {
      fontSize: 11,
      fontWeight: '600',
    },
    statusTextPending: {
      color: colors.warning,
    },
    statusTextAccepted: {
      color: colors.success,
    },
    statusTextExpired: {
      color: colors.error,
    },
    inviteDetails: {
      gap: 8,
      marginBottom: 12,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    detailText: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    actionsContainer: {
      flexDirection: 'row',
      gap: 8,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    actionButtonText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.foreground,
    },
    deleteButton: {
      borderColor: colors.error + '40',
      backgroundColor: colors.error + '10',
    },
    deleteButtonText: {
      color: colors.error,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: colors.textSecondary,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 48,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
      marginTop: 16,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });

  useEffect(() => {
    loadInvites();
  }, [company?.id]);

  const loadInvites = async () => {
    if (!company?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const result = await getCompanyInvites(company.id);

    if (result.success && result.invites) {
      setInvites(result.invites);
    } else {
      Alert.alert('Erro', result.error || 'Não foi possível carregar convites');
    }

    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInvites();
    setRefreshing(false);
  };

  const handleCopyLink = async (token: string) => {
    const link = generateInviteLink(token);
    await Clipboard.setStringAsync(link);

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    Alert.alert('Sucesso', 'Link copiado para área de transferência!');
  };

  const handleResend = async (inviteId: string) => {
    Alert.alert(
      'Reenviar Convite',
      'Isso criará um novo convite e invalidará o anterior. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Reenviar',
          onPress: async () => {
            const result = await resendInvite(inviteId);

            if (result.success) {
              if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }

              Alert.alert(
                'Convite Reenviado',
                'Um novo link foi criado e copiado para área de transferência.',
                [
                  {
                    text: 'Ver Link',
                    onPress: () => {
                      Alert.alert('Link do Convite', result.link || '');
                    },
                  },
                  { text: 'OK' },
                ]
              );

              if (result.link) {
                await Clipboard.setStringAsync(result.link);
              }

              loadInvites();
            } else {
              Alert.alert('Erro', result.error || 'Não foi possível reenviar convite');
            }
          },
        },
      ]
    );
  };

  const handleCancel = async (inviteId: string, email: string) => {
    Alert.alert('Cancelar Convite', `Tem certeza que deseja cancelar o convite para ${email}?`, [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim, Cancelar',
        style: 'destructive',
        onPress: async () => {
          const result = await cancelInvite(inviteId);

          if (result.success) {
            if (Platform.OS !== 'web') {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }

            loadInvites();
          } else {
            Alert.alert('Erro', result.error || 'Não foi possível cancelar convite');
          }
        },
      },
    ]);
  };

  const getInviteStatus = (invite: InviteWithDetails) => {
    if (invite.accepted) return 'accepted';
    if (new Date(invite.expires_at) < new Date()) return 'expired';
    return 'pending';
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrador';
      case 'member':
        return 'Membro';
      case 'viewer':
        return 'Visualizador';
      default:
        return role;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredInvites = invites.filter((invite) => {
    if (filterStatus === 'all') return true;
    return getInviteStatus(invite) === filterStatus;
  });

  const renderInvite = ({ item }: { item: InviteWithDetails }) => {
    const status = getInviteStatus(item);
    const isPending = status === 'pending';
    const isExpired = status === 'expired';
    const isAccepted = status === 'accepted';

    return (
      <View style={styles.inviteCard}>
        <View style={styles.inviteHeader}>
          <View style={styles.inviteInfo}>
            <Text style={styles.inviteEmail}>{item.email}</Text>
            <Text style={styles.inviteRole}>{getRoleLabel(item.role)}</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              isPending && styles.statusBadgePending,
              isAccepted && styles.statusBadgeAccepted,
              isExpired && styles.statusBadgeExpired,
            ]}>
            {isPending && <Clock size={12} color={colors.warning} />}
            {isAccepted && <CheckCircle size={12} color={colors.success} />}
            {isExpired && <XCircle size={12} color={colors.error} />}
            <Text
              style={[
                styles.statusText,
                isPending && styles.statusTextPending,
                isAccepted && styles.statusTextAccepted,
                isExpired && styles.statusTextExpired,
              ]}>
              {isPending && 'Pendente'}
              {isAccepted && 'Aceito'}
              {isExpired && 'Expirado'}
            </Text>
          </View>
        </View>

        <View style={styles.inviteDetails}>
          <View style={styles.detailRow}>
            <Mail size={14} color={colors.textSecondary} />
            <Text style={styles.detailText}>Convidado por {item.invited_by_email}</Text>
          </View>

          <View style={styles.detailRow}>
            <Clock size={14} color={colors.textSecondary} />
            <Text style={styles.detailText}>
              {isAccepted
                ? `Aceito em ${formatDate(item.accepted_at!)}`
                : `Expira em ${formatDate(item.expires_at)}`}
            </Text>
          </View>
        </View>

        {!isAccepted && (
          <View style={styles.actionsContainer}>
            {isPending && (
              <>
                <Pressable
                  style={({ pressed }) => [
                    styles.actionButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                  onPress={() => handleCopyLink(item.token)}>
                  <Copy size={14} color={colors.foreground} />
                  <Text style={styles.actionButtonText}>Copiar Link</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.actionButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                  onPress={() => handleResend(item.id)}>
                  <RotateCw size={14} color={colors.foreground} />
                  <Text style={styles.actionButtonText}>Reenviar</Text>
                </Pressable>
              </>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.deleteButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
              onPress={() => handleCancel(item.id, item.email)}>
              <Trash2 size={14} color={colors.error} />
              <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Cancelar</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
            </Pressable>
            <Text style={styles.headerTitle}>Histórico de Convites</Text>
            <View style={styles.spacer} />
          </View>

          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Carregando convites...</Text>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
          </Pressable>
          <Text style={styles.headerTitle}>Histórico de Convites</Text>
          <View style={styles.spacer} />
        </View>

        <View style={styles.filterContainer}>
          {(['all', 'pending', 'accepted', 'expired'] as const).map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setFilterStatus(filter)}
              style={({ pressed }) => [
                styles.filterButton,
                filterStatus === filter && styles.filterButtonActive,
                { opacity: pressed ? 0.7 : 1 },
              ]}>
              <Text
                style={[
                  styles.filterButtonText,
                  filterStatus === filter && styles.filterButtonTextActive,
                ]}>
                {filter === 'all' && 'Todos'}
                {filter === 'pending' && 'Pendentes'}
                {filter === 'accepted' && 'Aceitos'}
                {filter === 'expired' && 'Expirados'}
              </Text>
            </Pressable>
          ))}
        </View>

        {filteredInvites.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Mail size={48} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>Nenhum convite encontrado</Text>
            <Text style={styles.emptyText}>
              {filterStatus === 'all'
                ? 'Comece convidando membros para sua equipe'
                : 'Nenhum convite com este status'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredInvites}
            renderItem={renderInvite}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
              />
            }
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
