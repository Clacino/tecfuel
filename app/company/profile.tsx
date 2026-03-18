import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useCompanyProfile, getCompletionFields } from '@/hooks/use-company-profile';
import { useAuth } from '@/hooks/use-auth';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AddressForm } from '@/components/address-form';
import { CompanyLogoUpload } from '@/components/company-logo-upload';
import {
  formatCNPJ,
  formatCPF,
  formatPhone,
  validateCNPJ,
  validateCPF,
  validatePhone,
  validateEmail,
} from '@/lib/validators/brazilian-docs';

export default function CompanyProfileScreen() {
  const colors = useColors();
  const { user } = useAuth();
  const { company, loading, updateCompany, uploadLogo, removeLogo } = useCompanyProfile();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    inscricao_estadual: '',
    inscricao_municipal: '',
    cep: '',
    endereco: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    telefone: '',
    email_contato: '',
    website: '',
    setor_atividade: '',
    numero_funcionarios: '',
    data_fundacao: '',
    responsavel_nome: '',
    responsavel_cpf: '',
    responsavel_cargo: '',
  });

  useEffect(() => {
    if (company) {
      setFormData({
        razao_social: company.razao_social || '',
        nome_fantasia: company.nome_fantasia || '',
        cnpj: company.cnpj || '',
        inscricao_estadual: company.inscricao_estadual || '',
        inscricao_municipal: company.inscricao_municipal || '',
        cep: company.cep || '',
        endereco: company.endereco || '',
        numero: company.numero || '',
        complemento: company.complemento || '',
        bairro: company.bairro || '',
        cidade: company.cidade || '',
        estado: company.estado || '',
        telefone: company.telefone || '',
        email_contato: company.email_contato || '',
        website: company.website || '',
        setor_atividade: company.setor_atividade || '',
        numero_funcionarios: company.numero_funcionarios?.toString() || '',
        data_fundacao: company.data_fundacao || '',
        responsavel_nome: company.responsavel_nome || '',
        responsavel_cpf: company.responsavel_cpf || '',
        responsavel_cargo: company.responsavel_cargo || '',
      });
    }
  }, [company]);

  const isAdmin = user?.role === 'admin';

  const handleSave = async () => {
    if (!formData.razao_social.trim()) {
      Alert.alert('Atenção', 'Por favor, informe a Razão Social');
      return;
    }

    if (formData.cnpj && !validateCNPJ(formData.cnpj)) {
      Alert.alert('Atenção', 'CNPJ inválido');
      return;
    }

    if (formData.telefone && !validatePhone(formData.telefone)) {
      Alert.alert('Atenção', 'Telefone inválido');
      return;
    }

    if (formData.email_contato && !validateEmail(formData.email_contato)) {
      Alert.alert('Atenção', 'E-mail inválido');
      return;
    }

    if (formData.responsavel_cpf && !validateCPF(formData.responsavel_cpf)) {
      Alert.alert('Atenção', 'CPF do responsável inválido');
      return;
    }

    setSaving(true);
    const success = await updateCompany({
      ...formData,
      numero_funcionarios: formData.numero_funcionarios
        ? parseInt(formData.numero_funcionarios)
        : undefined,
    });
    setSaving(false);

    if (success) {
      setEditing(false);
      Alert.alert('Sucesso', 'Dados da empresa atualizados com sucesso!');
    } else {
      Alert.alert('Erro', 'Não foi possível atualizar os dados da empresa');
    }
  };

  const handleCancel = () => {
    if (company) {
      setFormData({
        razao_social: company.razao_social || '',
        nome_fantasia: company.nome_fantasia || '',
        cnpj: company.cnpj || '',
        inscricao_estadual: company.inscricao_estadual || '',
        inscricao_municipal: company.inscricao_municipal || '',
        cep: company.cep || '',
        endereco: company.endereco || '',
        numero: company.numero || '',
        complemento: company.complemento || '',
        bairro: company.bairro || '',
        cidade: company.cidade || '',
        estado: company.estado || '',
        telefone: company.telefone || '',
        email_contato: company.email_contato || '',
        website: company.website || '',
        setor_atividade: company.setor_atividade || '',
        numero_funcionarios: company.numero_funcionarios?.toString() || '',
        data_fundacao: company.data_fundacao || '',
        responsavel_nome: company.responsavel_nome || '',
        responsavel_cpf: company.responsavel_cpf || '',
        responsavel_cargo: company.responsavel_cargo || '',
      });
    }
    setEditing(false);
  };

  const handleLogoUpload = async (uri: string): Promise<boolean> => {
    const url = await uploadLogo(uri);
    return !!url;
  };

  const handleLogoRemove = async (): Promise<boolean> => {
    return await removeLogo();
  };

  const completionData = getCompletionFields(company);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      padding: 24,
      paddingTop: Platform.OS === 'ios' ? 60 : 40,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    backButton: {
      padding: 8,
    },
    editButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      padding: 8,
      paddingHorizontal: 12,
      backgroundColor: colors.primary + '20',
      borderRadius: 8,
    },
    editButtonText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 8,
    },
    completionContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 8,
    },
    completionBar: {
      flex: 1,
      height: 8,
      backgroundColor: colors.border,
      borderRadius: 4,
      overflow: 'hidden',
    },
    completionProgress: {
      height: '100%',
      backgroundColor: colors.primary,
    },
    completionText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.foreground,
    },
    scrollContent: {
      padding: 24,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 16,
    },
    fieldContainer: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
      marginBottom: 8,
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
    inputDisabled: {
      opacity: 0.6,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    flex1: {
      flex: 1,
    },
    footer: {
      padding: 24,
      paddingBottom: Platform.OS === 'ios' ? 40 : 24,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: 12,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: 12,
    },
    button: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButton: {
      backgroundColor: colors.primary,
    },
    secondaryButton: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
    },
    primaryButtonText: {
      color: '#FFFFFF',
    },
    secondaryButtonText: {
      color: colors.foreground,
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.7 : 1 }]}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>

          {!editing && isAdmin && (
            <Pressable
              onPress={() => setEditing(true)}
              style={({ pressed }) => [styles.editButton, { opacity: pressed ? 0.7 : 1 }]}
            >
              <IconSymbol name="pencil" size={16} color={colors.primary} />
              <Text style={styles.editButtonText}>Editar</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.title}>Perfil da Empresa</Text>

        <View style={styles.completionContainer}>
          <View style={styles.completionBar}>
            <View
              style={[
                styles.completionProgress,
                { width: `${company?.profile_completion_percentage || 0}%` },
              ]}
            />
          </View>
          <Text style={styles.completionText}>
            {company?.profile_completion_percentage || 0}%
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.section, { alignItems: 'center' }]}>
          <CompanyLogoUpload
            currentLogoUrl={company?.logo_url}
            onUpload={handleLogoUpload}
            onRemove={handleLogoRemove}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados Cadastrais</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              Razão Social <Text style={styles.requiredMark}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.razao_social}
              onChangeText={(text) => setFormData({ ...formData, razao_social: text })}
              placeholder="Nome empresarial completo"
              editable={editing}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Nome Fantasia</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.nome_fantasia}
              onChangeText={(text) => setFormData({ ...formData, nome_fantasia: text })}
              placeholder="Nome comercial"
              editable={editing}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              CNPJ <Text style={styles.requiredMark}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.cnpj}
              onChangeText={(text) => setFormData({ ...formData, cnpj: formatCNPJ(text) })}
              placeholder="00.000.000/0000-00"
              keyboardType="numeric"
              maxLength={18}
              editable={editing}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.fieldContainer, styles.flex1]}>
              <Text style={styles.label}>Inscrição Estadual</Text>
              <TextInput
                style={[styles.input, !editing && styles.inputDisabled]}
                value={formData.inscricao_estadual}
                onChangeText={(text) => setFormData({ ...formData, inscricao_estadual: text })}
                placeholder="IE"
                editable={editing}
              />
            </View>

            <View style={[styles.fieldContainer, styles.flex1]}>
              <Text style={styles.label}>Inscrição Municipal</Text>
              <TextInput
                style={[styles.input, !editing && styles.inputDisabled]}
                value={formData.inscricao_municipal}
                onChangeText={(text) => setFormData({ ...formData, inscricao_municipal: text })}
                placeholder="IM"
                editable={editing}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          <AddressForm
            value={{
              cep: formData.cep,
              endereco: formData.endereco,
              numero: formData.numero,
              complemento: formData.complemento,
              bairro: formData.bairro,
              cidade: formData.cidade,
              estado: formData.estado,
            }}
            onChange={(address) => setFormData({ ...formData, ...address })}
            editable={editing}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contato</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Telefone</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.telefone}
              onChangeText={(text) => setFormData({ ...formData, telefone: formatPhone(text) })}
              placeholder="(00) 00000-0000"
              keyboardType="phone-pad"
              maxLength={15}
              editable={editing}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.email_contato}
              onChangeText={(text) => setFormData({ ...formData, email_contato: text })}
              placeholder="contato@empresa.com.br"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={editing}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Website</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.website}
              onChangeText={(text) => setFormData({ ...formData, website: text })}
              placeholder="https://www.empresa.com.br"
              keyboardType="url"
              autoCapitalize="none"
              editable={editing}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações Gerais</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Setor de Atividade</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.setor_atividade}
              onChangeText={(text) => setFormData({ ...formData, setor_atividade: text })}
              placeholder="Ex: Indústria, Comércio, Serviços"
              editable={editing}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.fieldContainer, styles.flex1]}>
              <Text style={styles.label}>Nº de Funcionários</Text>
              <TextInput
                style={[styles.input, !editing && styles.inputDisabled]}
                value={formData.numero_funcionarios}
                onChangeText={(text) =>
                  setFormData({ ...formData, numero_funcionarios: text.replace(/\D/g, '') })
                }
                placeholder="0"
                keyboardType="numeric"
                editable={editing}
              />
            </View>

            <View style={[styles.fieldContainer, styles.flex1]}>
              <Text style={styles.label}>Data de Fundação</Text>
              <TextInput
                style={[styles.input, !editing && styles.inputDisabled]}
                value={formData.data_fundacao}
                onChangeText={(text) => setFormData({ ...formData, data_fundacao: text })}
                placeholder="AAAA-MM-DD"
                editable={editing}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Responsável Legal</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              Nome <Text style={styles.requiredMark}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.responsavel_nome}
              onChangeText={(text) => setFormData({ ...formData, responsavel_nome: text })}
              placeholder="Nome completo"
              editable={editing}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              CPF <Text style={styles.requiredMark}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.responsavel_cpf}
              onChangeText={(text) =>
                setFormData({ ...formData, responsavel_cpf: formatCPF(text) })
              }
              placeholder="000.000.000-00"
              keyboardType="numeric"
              maxLength={14}
              editable={editing}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              Cargo <Text style={styles.requiredMark}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, !editing && styles.inputDisabled]}
              value={formData.responsavel_cargo}
              onChangeText={(text) => setFormData({ ...formData, responsavel_cargo: text })}
              placeholder="Ex: Diretor, Gerente, Proprietário"
              editable={editing}
            />
          </View>
        </View>
      </ScrollView>

      {editing && (
        <View style={styles.footer}>
          <View style={styles.buttonRow}>
            <Pressable
              onPress={handleCancel}
              disabled={saving}
              style={({ pressed }) => [
                styles.button,
                styles.secondaryButton,
                (pressed || saving) && styles.buttonDisabled,
              ]}
            >
              <Text style={[styles.buttonText, styles.secondaryButtonText]}>Cancelar</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={({ pressed }) => [
                styles.button,
                styles.primaryButton,
                (pressed || saving) && styles.buttonDisabled,
              ]}
            >
              <Text style={[styles.buttonText, styles.primaryButtonText]}>
                {saving ? 'Salvando...' : 'Salvar'}
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
