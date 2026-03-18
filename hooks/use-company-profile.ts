import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from './use-auth';

export interface CompanyProfile {
  id: string;
  name: string;
  razao_social?: string;
  nome_fantasia?: string;
  cnpj?: string;
  inscricao_estadual?: string;
  inscricao_municipal?: string;
  cep?: string;
  endereco?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  telefone?: string;
  email_contato?: string;
  website?: string;
  logo_url?: string;
  setor_atividade?: string;
  numero_funcionarios?: number;
  data_fundacao?: string;
  responsavel_nome?: string;
  responsavel_cpf?: string;
  responsavel_cargo?: string;
  profile_completed_at?: string;
  profile_completion_percentage?: number;
  created_at: string;
  updated_at: string;
}

export function useCompanyProfile() {
  const { user } = useAuth();
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompany = async () => {
    if (!user?.companyId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('companies')
        .select('*')
        .eq('id', user.companyId)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      setCompany(data);
    } catch (err: any) {
      console.error('Error fetching company:', err);
      setError(err.message || 'Erro ao carregar dados da empresa');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, [user?.companyId]);

  const updateCompany = async (updates: Partial<CompanyProfile>): Promise<boolean> => {
    if (!user?.companyId) {
      setError('Empresa não identificada');
      return false;
    }

    try {
      setError(null);

      const completionPercentage = calculateCompletionPercentage({
        ...company,
        ...updates,
      } as CompanyProfile);

      const updateData = {
        ...updates,
        profile_completion_percentage: completionPercentage,
        updated_at: new Date().toISOString(),
      };

      if (completionPercentage === 100 && !company?.profile_completed_at) {
        updateData.profile_completed_at = new Date().toISOString();
      }

      const { data, error: updateError } = await supabase
        .from('companies')
        .update(updateData)
        .eq('id', user.companyId)
        .select()
        .single();

      if (updateError) {
        throw updateError;
      }

      setCompany(data);
      return true;
    } catch (err: any) {
      console.error('Error updating company:', err);
      setError(err.message || 'Erro ao atualizar dados da empresa');
      return false;
    }
  };

  const uploadLogo = async (uri: string): Promise<string | null> => {
    if (!user?.companyId) {
      setError('Empresa não identificada');
      return null;
    }

    try {
      const fileExt = uri.split('.').pop();
      const fileName = `${user.companyId}-${Date.now()}.${fileExt}`;
      const filePath = `company-logos/${fileName}`;

      const response = await fetch(uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from('public')
        .upload(filePath, blob, {
          contentType: `image/${fileExt}`,
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from('public')
        .getPublicUrl(filePath);

      if (urlData.publicUrl) {
        await updateCompany({ logo_url: urlData.publicUrl });
        return urlData.publicUrl;
      }

      return null;
    } catch (err: any) {
      console.error('Error uploading logo:', err);
      setError(err.message || 'Erro ao fazer upload do logo');
      return null;
    }
  };

  const removeLogo = async (): Promise<boolean> => {
    if (!company?.logo_url) return false;

    try {
      const path = company.logo_url.split('/').slice(-2).join('/');

      const { error: deleteError } = await supabase.storage
        .from('public')
        .remove([path]);

      if (deleteError) {
        throw deleteError;
      }

      await updateCompany({ logo_url: null });
      return true;
    } catch (err: any) {
      console.error('Error removing logo:', err);
      setError(err.message || 'Erro ao remover logo');
      return false;
    }
  };

  return {
    company,
    loading,
    error,
    updateCompany,
    uploadLogo,
    removeLogo,
    refetch: fetchCompany,
  };
}

function calculateCompletionPercentage(company: CompanyProfile): number {
  const fields = [
    'razao_social',
    'nome_fantasia',
    'cnpj',
    'cep',
    'endereco',
    'numero',
    'bairro',
    'cidade',
    'estado',
    'telefone',
    'email_contato',
    'responsavel_nome',
    'responsavel_cpf',
    'responsavel_cargo',
  ];

  const filledFields = fields.filter((field) => {
    const value = company[field as keyof CompanyProfile];
    return value !== null && value !== undefined && value !== '';
  });

  return Math.round((filledFields.length / fields.length) * 100);
}

export function getCompletionFields(company: CompanyProfile | null): {
  total: number;
  completed: number;
  missing: string[];
} {
  if (!company) {
    return { total: 0, completed: 0, missing: [] };
  }

  const fieldLabels: Record<string, string> = {
    razao_social: 'Razão Social',
    nome_fantasia: 'Nome Fantasia',
    cnpj: 'CNPJ',
    cep: 'CEP',
    endereco: 'Endereço',
    numero: 'Número',
    bairro: 'Bairro',
    cidade: 'Cidade',
    estado: 'Estado',
    telefone: 'Telefone',
    email_contato: 'E-mail',
    responsavel_nome: 'Nome do Responsável',
    responsavel_cpf: 'CPF do Responsável',
    responsavel_cargo: 'Cargo do Responsável',
  };

  const fields = Object.keys(fieldLabels);
  const missing: string[] = [];

  fields.forEach((field) => {
    const value = company[field as keyof CompanyProfile];
    if (!value || value === '') {
      missing.push(fieldLabels[field]);
    }
  });

  return {
    total: fields.length,
    completed: fields.length - missing.length,
    missing,
  };
}
