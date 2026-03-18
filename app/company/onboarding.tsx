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
} from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useCompanyProfile } from '@/hooks/use-company-profile';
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
import { AddressData } from '@/lib/services/viacep';

type Step = 1 | 2 | 3;

export default function CompanyOnboardingScreen() {
  const colors = useColors();
  const { company, updateCompany, uploadLogo } = useCompanyProfile();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [saving, setSaving] = useState(false);

  const [step1Data, setStep1Data] = useState({
    razao_social: company?.razao_social || '',
    nome_fantasia: company?.nome_fantasia || '',
    cnpj: company?.cnpj || '',
  });

  const [step2Data, setStep2Data] = useState<AddressData & { telefone: string; email_contato: string; website: string }>({
    cep: company?.cep || '',
    endereco: company?.endereco || '',
    numero: company?.numero || '',
    complemento: company?.complemento || '',
    bairro: company?.bairro || '',
    cidade: company?.cidade || '',
    estado: company?.estado || '',
    telefone: company?.telefone || '',
    email_contato: company?.email_contato || '',
    website: company?.website || '',
  });

  const [step3Data, setStep3Data] = useState({
    responsavel_nome: company?.responsavel_nome || '',
    responsavel_cpf: company?.responsavel_cpf || '',
    responsavel_cargo: company?.responsavel_cargo || '',
  });

  const [logoUri, setLogoUri] = useState<string | undefined>(company?.logo_url);

  const validateStep1 = (): boolean => {
    if (!step1Data.razao_social.trim()) {
      Alert.alert('Atenção', 'Por favor, informe a Razão Social');
      return false;
    }

    if (!step1Data.cnpj.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o CNPJ');
      return false;
    }

    if (!validateCNPJ(step1Data.cnpj)) {
      Alert.alert('Atenção', 'CNPJ inválido');
      return false;
    }

    return true;
  };

  const validateStep2 = (): boolean => {
    if (!step2Data.cep.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o CEP');
      return false;
    }

    if (!step2Data.endereco.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o endereço');
      return false;
    }

    if (!step2Data.bairro.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o bairro');
      return false;
    }

    if (!step2Data.cidade.trim()) {
      Alert.alert('Atenção', 'Por favor, informe a cidade');
      return false;
    }

    if (!step2Data.estado) {
      Alert.alert('Atenção', 'Por favor, selecione o estado');
      return false;
    }

    if (step2Data.telefone && !validatePhone(step2Data.telefone)) {
      Alert.alert('Atenção', 'Telefone inválido');
      return false;
    }

    if (step2Data.email_contato && !validateEmail(step2Data.email_contato)) {
      Alert.alert('Atenção', 'E-mail inválido');
      return false;
    }

    return true;
  };

  const validateStep3 = (): boolean => {
    if (!step3Data.responsavel_nome.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o nome do responsável');
      return false;
    }

    if (!step3Data.responsavel_cpf.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o CPF do responsável');
      return false;
    }

    if (!validateCPF(step3Data.responsavel_cpf)) {
      Alert.alert('Atenção', 'CPF do responsável inválido');
      return false;
    }

    if (!step3Data.responsavel_cargo.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o cargo do responsável');
      return false;
    }

    return true;
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
      setSaving(true);
      const success = await updateCompany(step1Data);
      setSaving(false);
      if (success) {
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      if (!validateStep2()) return;
      setSaving(true);
      const success = await updateCompany(step2Data);
      setSaving(false);
      if (success) {
        setCurrentStep(3);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  const handleFinish = async () => {
    if (!validateStep3()) return;

    setSaving(true);
    const success = await updateCompany(step3Data);
    setSaving(false);

    if (success) {
      Alert.alert('Sucesso', 'Cadastro da empresa concluído com sucesso!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    }
  };

  const handleLogoUpload = async (uri: string): Promise<boolean> => {
    const url = await uploadLogo(uri);
    if (url) {
      setLogoUri(url);
      return true;
    }
    return false;
  };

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
    skipButton: {
      padding: 8,
    },
    skipText: {
      color: colors.muted,
      fontSize: 14,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: colors.muted,
      marginBottom: 16,
    },
    progressContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    progressDot: {
      flex: 1,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
    },
    progressDotActive: {
      backgroundColor: colors.primary,
    },
    scrollContent: {
      padding: 24,
    },
    fieldContainer: {
      marginBottom: 20,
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
  });

  const renderStep1 = () => (
    <View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Razão Social <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={step1Data.razao_social}
          onChangeText={(text) => setStep1Data({ ...step1Data, razao_social: text })}
          placeholder="Nome empresarial completo"
          autoCapitalize="words"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Nome Fantasia</Text>
        <TextInput
          style={styles.input}
          value={step1Data.nome_fantasia}
          onChangeText={(text) => setStep1Data({ ...step1Data, nome_fantasia: text })}
          placeholder="Nome comercial"
          autoCapitalize="words"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          CNPJ <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={step1Data.cnpj}
          onChangeText={(text) => setStep1Data({ ...step1Data, cnpj: formatCNPJ(text) })}
          placeholder="00.000.000/0000-00"
          keyboardType="numeric"
          maxLength={18}
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <AddressForm
        value={{
          cep: step2Data.cep,
          endereco: step2Data.endereco,
          numero: step2Data.numero,
          complemento: step2Data.complemento,
          bairro: step2Data.bairro,
          cidade: step2Data.cidade,
          estado: step2Data.estado,
        }}
        onChange={(address) => setStep2Data({ ...step2Data, ...address })}
      />

      <View style={[styles.fieldContainer, { marginTop: 20 }]}>
        <Text style={styles.label}>Telefone</Text>
        <TextInput
          style={styles.input}
          value={step2Data.telefone}
          onChangeText={(text) => setStep2Data({ ...step2Data, telefone: formatPhone(text) })}
          placeholder="(00) 00000-0000"
          keyboardType="phone-pad"
          maxLength={15}
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>E-mail de Contato</Text>
        <TextInput
          style={styles.input}
          value={step2Data.email_contato}
          onChangeText={(text) => setStep2Data({ ...step2Data, email_contato: text })}
          placeholder="contato@empresa.com.br"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Website</Text>
        <TextInput
          style={styles.input}
          value={step2Data.website}
          onChangeText={(text) => setStep2Data({ ...step2Data, website: text })}
          placeholder="https://www.empresa.com.br"
          keyboardType="url"
          autoCapitalize="none"
        />
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <View style={[styles.fieldContainer, { alignItems: 'center', marginBottom: 32 }]}>
        <CompanyLogoUpload currentLogoUrl={logoUri} onUpload={handleLogoUpload} />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Nome do Responsável <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={step3Data.responsavel_nome}
          onChangeText={(text) => setStep3Data({ ...step3Data, responsavel_nome: text })}
          placeholder="Nome completo do responsável legal"
          autoCapitalize="words"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          CPF do Responsável <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={step3Data.responsavel_cpf}
          onChangeText={(text) =>
            setStep3Data({ ...step3Data, responsavel_cpf: formatCPF(text) })
          }
          placeholder="000.000.000-00"
          keyboardType="numeric"
          maxLength={14}
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Cargo do Responsável <Text style={styles.requiredMark}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={step3Data.responsavel_cargo}
          onChangeText={(text) => setStep3Data({ ...step3Data, responsavel_cargo: text })}
          placeholder="Ex: Diretor, Gerente, Proprietário"
          autoCapitalize="words"
        />
      </View>
    </View>
  );

  const stepTitles = {
    1: 'Dados Básicos',
    2: 'Endereço e Contato',
    3: 'Logo e Responsável',
  };

  const stepSubtitles = {
    1: 'Informações principais da empresa',
    2: 'Localização e formas de contato',
    3: 'Identidade visual e dados do responsável legal',
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
          {currentStep > 1 ? (
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.7 : 1 }]}
            >
              <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
            </Pressable>
          ) : (
            <View style={{ width: 40 }} />
          )}

          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [styles.skipButton, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={styles.skipText}>Pular</Text>
          </Pressable>
        </View>

        <Text style={styles.title}>{stepTitles[currentStep]}</Text>
        <Text style={styles.subtitle}>{stepSubtitles[currentStep]}</Text>

        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, currentStep >= 1 && styles.progressDotActive]} />
          <View style={[styles.progressDot, currentStep >= 2 && styles.progressDotActive]} />
          <View style={[styles.progressDot, currentStep >= 3 && styles.progressDotActive]} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep < 3 ? (
          <Pressable
            onPress={handleNext}
            disabled={saving}
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              (pressed || saving) && styles.buttonDisabled,
            ]}
          >
            <Text style={[styles.buttonText, styles.primaryButtonText]}>
              {saving ? 'Salvando...' : 'Próximo'}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleFinish}
            disabled={saving}
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              (pressed || saving) && styles.buttonDisabled,
            ]}
          >
            <Text style={[styles.buttonText, styles.primaryButtonText]}>
              {saving ? 'Finalizando...' : 'Concluir'}
            </Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
