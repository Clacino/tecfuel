#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Carregar variáveis do .env manualmente
function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), '.env');
    const envContent = readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n');

    const env = {};
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          env[key.trim()] = valueParts.join('=').trim();
        }
      }
    }
    return env;
  } catch (error) {
    console.error('Erro ao ler .env:', error.message);
    return {};
  }
}

const env = loadEnv();
const SUPABASE_URL = env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Variáveis de ambiente não encontradas!');
  console.error('Certifique-se de que EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY estão definidas no .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function createTestUser() {
  console.log('🚀 Criando usuário de teste...\n');

  const testUser = {
    email: 'teste@exemplo.com',
    password: '123456',
    name: 'Usuário Teste',
    companyName: 'Empresa Teste'
  };

  try {
    // 1. Criar usuário no auth
    console.log('1️⃣ Criando autenticação...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testUser.email,
      password: testUser.password,
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log('⚠️  Usuário já existe! Tente fazer login com:');
        console.log(`   Email: ${testUser.email}`);
        console.log(`   Senha: ${testUser.password}`);
        return;
      }
      throw authError;
    }

    if (!authData.user) {
      throw new Error('Falha ao criar usuário');
    }

    console.log('✅ Autenticação criada!');

    // 2. Criar perfil do usuário
    console.log('2️⃣ Criando perfil...');
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: authData.user.id,
        name: testUser.name,
        email: testUser.email,
      });

    if (profileError) throw profileError;
    console.log('✅ Perfil criado!');

    // 3. Criar empresa
    console.log('3️⃣ Criando empresa...');
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({ name: testUser.companyName })
      .select()
      .single();

    if (companyError) throw companyError;
    console.log('✅ Empresa criada!');

    // 4. Associar usuário à empresa
    console.log('4️⃣ Associando usuário à empresa...');
    const { error: memberError } = await supabase
      .from('company_members')
      .insert({
        company_id: company.id,
        user_id: authData.user.id,
        role: 'admin',
      });

    if (memberError) throw memberError;
    console.log('✅ Usuário associado à empresa!');

    console.log('\n✅ SUCESSO! Usuário de teste criado!\n');
    console.log('📧 Email: ', testUser.email);
    console.log('🔐 Senha: ', testUser.password);
    console.log('\n🎯 Agora você pode fazer login no app!');

  } catch (error) {
    console.error('\n❌ Erro ao criar usuário:', error.message);
    process.exit(1);
  }
}

createTestUser();
