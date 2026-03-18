/**
 * Invite Acceptance Screen
 *
 * Allows users to accept company invites via token
 * Accessible through deep links: myapp://invite/[token]
 */

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { validateInviteToken, acceptInvite, type Invite } from '@/lib/invite-service';
import { useCustomAuth } from '@/hooks/use-custom-auth';
import { supabase } from '@/lib/supabase-client';
import { CheckCircle, XCircle, Building2, Mail, Shield, Clock } from 'lucide-react-native';

export default function InviteAcceptanceScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();
  const colors = useColors();
  const { user } = useCustomAuth();

  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [invite, setInvite] = useState<Invite | null>(null);
  const [companyName, setCompanyName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (token) {
      validateToken();
    }
  }, [token]);

  const validateToken = async () => {
    setLoading(true);
    setError(null);

    const validation = await validateInviteToken(token);

    if (!validation.valid || !validation.invite) {
      setError(validation.error || 'Convite inválido');
      setLoading(false);
      return;
    }

    setInvite(validation.invite);

    // Fetch company name
    const { data: company } = await supabase
      .from('companies')
      .select('name')
      .eq('id', validation.invite.company_id)
      .single();

    if (company) {
      setCompanyName(company.name);
    }

    setLoading(false);
  };

  const handleAccept = async () => {
    if (!invite || !user) {
      // Redirect to signup with invite token
      router.push(`/signup?invite=${token}`);
      return;
    }

    setAccepting(true);
    setError(null);

    const result = await acceptInvite(token, user.id);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 2000);
    } else {
      setError(result.error || 'Erro ao aceitar convite');
    }

    setAccepting(false);
  };

  const handleDecline = () => {
    router.replace('/');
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

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Pode gerenciar equipe, ativos e todas as configurações';
      case 'member':
        return 'Pode adicionar medições e gerenciar ativos';
      case 'viewer':
        return 'Pode apenas visualizar dados';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          Validando convite...
        </Text>
      </View>
    );
  }

  if (success) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.successContainer}>
          <CheckCircle size={64} color={colors.success} />
          <Text style={[styles.successTitle, { color: colors.text }]}>
            Convite Aceito!
          </Text>
          <Text style={[styles.successMessage, { color: colors.textSecondary }]}>
            Bem-vindo à equipe! Redirecionando...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !invite) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <XCircle size={64} color={colors.error} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Convite Inválido
          </Text>
          <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
            {error || 'Este convite não é válido ou expirou.'}
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={() => router.replace('/')}>
            <Text style={styles.buttonText}>Voltar ao Início</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const expiresAt = new Date(invite.expires_at);
  const daysUntilExpiration = Math.ceil(
    (expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
          <Building2 size={48} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>
          Você foi convidado!
        </Text>
        <Text style={[styles.companyName, { color: colors.primary }]}>
          {companyName}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.infoRow}>
          <Mail size={20} color={colors.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              E-mail
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {invite.email}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Shield size={20} color={colors.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              Permissão
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {getRoleLabel(invite.role)}
            </Text>
            <Text style={[styles.infoDescription, { color: colors.textSecondary }]}>
              {getRoleDescription(invite.role)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Clock size={20} color={colors.textSecondary} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              Validade
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {daysUntilExpiration} {daysUntilExpiration === 1 ? 'dia' : 'dias'} restantes
            </Text>
          </View>
        </View>
      </View>

      {!user && (
        <View style={[styles.warningCard, { backgroundColor: colors.warningLight }]}>
          <Text style={[styles.warningText, { color: colors.warning }]}>
            Você precisa criar uma conta ou fazer login para aceitar este convite.
          </Text>
        </View>
      )}

      {error && (
        <View style={[styles.errorCard, { backgroundColor: colors.errorLight }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <Pressable
          style={[
            styles.button,
            styles.acceptButton,
            { backgroundColor: colors.primary },
            accepting && styles.buttonDisabled,
          ]}
          onPress={handleAccept}
          disabled={accepting}>
          {accepting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {user ? 'Aceitar Convite' : 'Criar Conta e Aceitar'}
            </Text>
          )}
        </Pressable>

        <Pressable
          style={[styles.button, styles.declineButton, { borderColor: colors.border }]}
          onPress={handleDecline}
          disabled={accepting}>
          <Text style={[styles.declineButtonText, { color: colors.text }]}>
            Recusar
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 40,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  companyName: {
    fontSize: 20,
    fontWeight: '600',
  },
  card: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 16,
  },
  warningCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  warningText: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  errorCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  buttonContainer: {
    gap: 12,
    marginTop: 8,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButton: {
    // specific styles for accept button
  },
  declineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  declineButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  successContainer: {
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 16,
    textAlign: 'center',
  },
  errorContainer: {
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
});
