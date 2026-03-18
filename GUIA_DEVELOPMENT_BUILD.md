# Guia Completo: Development Build

## O Que é Development Build?

Um **Development Build** é como criar um "Expo Go personalizado" específico para o seu app:

- ✅ Contém TODAS as dependências nativas do seu projeto
- ✅ Você instala UMA VEZ no dispositivo
- ✅ Depois funciona IGUAL ao Expo Go (hot reload, fast refresh)
- ✅ SEM limitações de bibliotecas nativas

---

## Por Que Usar Development Build?

### Problema com Expo Go
- O Expo Go tem bibliotecas nativas pré-instaladas, mas é limitado
- Não suporta bibliotecas como `react-native-reanimated` com worklets personalizados
- Algumas funcionalidades simplesmente não funcionam

### Solução: Development Build
- Seu próprio build personalizado
- Todas as bibliotecas nativas que você precisa
- Mesma experiência de desenvolvimento rápido
- **Você NÃO perde o hot reload!**

---

## Como Funciona o Fluxo de Trabalho

### 1️⃣ Primeira Vez (Setup Inicial)

#### Opção A: Build na Nuvem com EAS (Recomendado)

```bash
# 1. Instalar EAS CLI globalmente
npm install -g eas-cli

# 2. Fazer login ou criar conta (grátis)
eas login
# ou
eas register

# 3. Configurar projeto (se necessário)
eas build:configure

# 4. Criar development build
npm run build:dev:android   # Para Android
npm run build:dev:ios       # Para iOS (precisa conta Apple Developer)
npm run build:dev:all       # Para ambos
```

**Tempo estimado:** 10-20 minutos (build na nuvem)

**O que acontece:**
1. EAS compila seu app na nuvem
2. Gera um QR code
3. Você escaneia e baixa o APK/IPA
4. Instala no dispositivo
5. Pronto! Agora você tem seu Development Build instalado

#### Opção B: Build Local (Mais Rápido, Requer Setup)

**Android (precisa Android Studio):**
```bash
npm run build:local:android
```

**iOS (precisa Xcode, apenas Mac):**
```bash
npm run build:local:ios
```

**Tempo estimado:** 3-5 minutos
**Vantagem:** Muito mais rápido após setup inicial
**Desvantagem:** Precisa instalar Android Studio ou Xcode

---

### 2️⃣ Desenvolvimento Diário (95% do Tempo)

Depois de instalar o Development Build **UMA VEZ**, você usa assim:

```bash
# Iniciar servidor de desenvolvimento
npm run dev:client

# Ou simplesmente
npm run dev
```

**No seu celular:**
1. Abrir o **Development Build** (NÃO o Expo Go)
2. Escanear QR code
3. App carrega com hot reload ativo
4. Fazer alterações no código
5. Ver mudanças instantaneamente (hot reload funciona!)

**É EXATAMENTE igual ao Expo Go**, mas sem limitações.

---

### 3️⃣ Quando Precisa Rebuild? (5% do Tempo)

**Você SÓ precisa reconstruir quando:**
- ✅ Adicionar/remover biblioteca nativa nova
- ✅ Alterar configurações nativas no `app.config.js`
- ✅ Alterar permissões ou plugins

**Você NÃO precisa reconstruir para:**
- ❌ Mudanças em código JavaScript/TypeScript
- ❌ Mudanças em componentes React
- ❌ Mudanças em estilos
- ❌ Mudanças em lógica de negócio
- ❌ 99% do desenvolvimento normal

---

## Scripts Disponíveis

Foram adicionados os seguintes scripts no `package.json`:

```json
{
  "scripts": {
    // Desenvolvimento
    "dev": "expo start",                          // Modo normal (Expo Go)
    "dev:client": "expo start --dev-client",      // Modo Development Build

    // Build na Nuvem (EAS)
    "build:dev:android": "eas build --profile development --platform android",
    "build:dev:ios": "eas build --profile development --platform ios",
    "build:dev:all": "eas build --profile development --platform all",

    // Build Local (requer Android Studio/Xcode)
    "build:local:android": "expo run:android",
    "build:local:ios": "expo run:ios"
  }
}
```

---

## Passo a Passo Completo

### Primeira Instalação (Fazer 1 Vez)

#### Método 1: Build na Nuvem (EAS) - Recomendado para Iniciantes

```bash
# 1. Instalar EAS CLI
npm install -g eas-cli

# 2. Fazer login
eas login

# 3. Criar development build para Android
npm run build:dev:android

# 4. Aguardar build terminar (10-20 min)

# 5. Escanear QR code gerado

# 6. Baixar e instalar APK no celular

# ✅ Pronto! Development Build instalado
```

#### Método 2: Build Local - Mais Rápido (Requer Setup)

**Para Android:**

```bash
# 1. Instalar Android Studio e configurar
# (seguir guia oficial: https://reactnative.dev/docs/environment-setup)

# 2. Conectar celular via USB ou iniciar emulador

# 3. Executar build local
npm run build:local:android

# 4. Aguardar build (3-5 min)

# ✅ App instalado automaticamente no dispositivo
```

**Para iOS (apenas Mac):**

```bash
# 1. Instalar Xcode da App Store

# 2. Executar build local
npm run build:local:ios

# 3. Aguardar build (3-5 min)

# ✅ App abre no simulador ou dispositivo
```

---

### Desenvolvimento Normal (Todos os Dias)

```bash
# 1. Iniciar servidor
npm run dev:client

# 2. No celular:
#    - Abrir Development Build (ícone do app instalado)
#    - Escanear QR code
#    - Desenvolver normalmente

# 3. Fazer alterações no código
#    → Hot reload funciona automaticamente! 🎉
```

---

### Quando Adicionar Nova Biblioteca Nativa

```bash
# 1. Instalar biblioteca
npm install nova-biblioteca-nativa

# 2. Reconstruir development build
npm run build:dev:android   # Build na nuvem
# ou
npm run build:local:android # Build local

# 3. Reinstalar no dispositivo

# 4. Voltar ao desenvolvimento normal
npm run dev:client
```

---

## Comparação: Expo Go vs Development Build

| Aspecto | Expo Go | Development Build |
|---------|---------|-------------------|
| **Instalação inicial** | 30 segundos | 10-20 min (primeira vez) |
| **Desenvolvimento diário** | Rápido | **Idêntico - Rápido** |
| **Hot reload** | ✅ Sim | ✅ Sim |
| **Fast refresh** | ✅ Sim | ✅ Sim |
| **Bibliotecas nativas** | ⚠️ Limitado | ✅ Todas |
| **Worklets (Reanimated)** | ❌ Limitado | ✅ Funciona |
| **Quando rebuild** | ❌ Nunca | ⚠️ Só ao mudar deps nativas |
| **Experiência dev** | Boa | **Igual + sem limitações** |

---

## Perguntas Frequentes

### 1. Vou perder o hot reload?
**NÃO!** O hot reload funciona exatamente igual. Você só está usando seu próprio build ao invés do Expo Go.

### 2. Vou ter que reconstruir toda hora?
**NÃO!** Apenas quando adicionar/remover bibliotecas nativas. Para 99% do desenvolvimento, você não reconstrói.

### 3. É mais lento desenvolver?
**NÃO!** Após a instalação inicial, é exatamente a mesma velocidade. O hot reload funciona normalmente.

### 4. Quanto custa o EAS Build?
- **Grátis:** 30 builds/mês para projetos pessoais
- **Pago:** Planos a partir de $29/mês para mais builds

### 5. Posso usar build local sem pagar?
**SIM!** Se tiver Android Studio ou Xcode instalado, pode fazer builds locais ilimitados gratuitamente.

### 6. O que acontece se eu tentar usar Expo Go agora?
Algumas funcionalidades podem não funcionar (como worklets avançados). Use sempre o Development Build.

### 7. Posso ter os dois (Expo Go e Dev Build)?
**SIM!** São apps separados. Pode ter ambos instalados.

---

## Troubleshooting

### Erro: "EAS CLI not found"
```bash
npm install -g eas-cli
```

### Erro: "No account found"
```bash
eas login
```

### Build fica travado
- Verificar conexão de internet
- Tentar novamente: `npm run build:dev:android`

### App não conecta ao servidor
- Certificar que está na mesma rede Wi-Fi
- Tentar reiniciar o servidor: `npm run dev:client`
- Verificar firewall

### Hot reload não funciona
- Reiniciar o servidor
- Reabrir o app no dispositivo
- Verificar que está usando `npm run dev:client` (não `npm run dev`)

---

## Checklist de Implementação

- [x] `expo-dev-client` instalado
- [x] `eas.json` configurado
- [x] Scripts adicionados no `package.json`
- [x] Documentação criada
- [ ] EAS CLI instalado globalmente (`npm install -g eas-cli`)
- [ ] Login no EAS realizado (`eas login`)
- [ ] Primeiro build criado (`npm run build:dev:android`)
- [ ] Development Build instalado no dispositivo
- [ ] Testado desenvolvimento com hot reload

---

## Recursos Úteis

- [Documentação Oficial Expo Dev Client](https://docs.expo.dev/develop/development-builds/introduction/)
- [Configuração EAS Build](https://docs.expo.dev/build/introduction/)
- [Setup Ambiente Android](https://reactnative.dev/docs/environment-setup)
- [Setup Ambiente iOS](https://reactnative.dev/docs/environment-setup)

---

## Próximos Passos

1. **Instalar EAS CLI:** `npm install -g eas-cli`
2. **Fazer login:** `eas login`
3. **Criar primeiro build:** `npm run build:dev:android`
4. **Instalar no celular**
5. **Desenvolver normalmente:** `npm run dev:client`

**Pronto! Agora você tem um ambiente de desenvolvimento completo sem limitações!** 🚀

---

## Resumo Executivo

**O que mudou:**
- ✅ Instalado `expo-dev-client`
- ✅ Configurado `eas.json` para builds
- ✅ Adicionados scripts úteis no `package.json`

**Como usar:**
1. Criar build uma vez: `npm run build:dev:android`
2. Instalar no celular
3. Desenvolver normalmente: `npm run dev:client`
4. Hot reload funciona igual!

**Quando reconstruir:**
- Apenas ao adicionar biblioteca nativa nova
- 99% do tempo você NÃO reconstrói

**Benefício principal:**
- Todas as funcionalidades nativas funcionam
- Mesma velocidade de desenvolvimento
- Sem limitações do Expo Go
