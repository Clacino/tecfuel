# 🚀 FuelTracker - Instruções de Instalação e Uso

## 📋 Pré-requisitos

✅ Node.js instalado (você já fez isso!)  
✅ Celular Android com app **Expo Go** instalado  
✅ Mac e celular na **mesma rede Wi-Fi**

---

## 📱 Passo 1: Instalar Expo Go no Celular

1. Abra a **Google Play Store** no seu celular Android
2. Busque por **"Expo Go"**
3. Instale o aplicativo (é gratuito)
4. Abra o app uma vez para verificar que funciona

---

## 💻 Passo 2: Iniciar o Aplicativo no Mac

### Método Simples (Recomendado):

1. Localize o arquivo **`INICIAR_APP.command`** na pasta do projeto
2. **Dê duplo-clique** neste arquivo
3. Se aparecer aviso de segurança:
   - Vá em **Preferências do Sistema → Segurança e Privacidade**
   - Clique em **"Abrir Assim Mesmo"**
4. Uma janela do Terminal vai abrir
5. Aguarde alguns minutos (na primeira vez demora mais)
6. Um **QR Code** aparecerá na tela

### Se o duplo-clique não funcionar:

1. Abra o **Terminal** (Aplicativos → Utilitários → Terminal)
2. Digite: `cd ` (cd seguido de espaço)
3. Arraste a pasta **fuel-tracker** para a janela do Terminal
4. Pressione **Enter**
5. Digite: `chmod +x INICIAR_APP.command`
6. Pressione **Enter**
7. Digite: `./INICIAR_APP.command`
8. Pressione **Enter**

---

## 📱 Passo 3: Conectar o Celular

1. Abra o app **Expo Go** no celular
2. Toque em **"Scan QR Code"**
3. Aponte a câmera para o QR Code que apareceu no Mac
4. Aguarde o app carregar (pode levar 1-2 minutos na primeira vez)
5. Pronto! O app FuelTracker vai abrir no seu celular

---

## ⚠️ Problemas Comuns

### "Não consigo escanear o QR Code"
- Verifique se Mac e celular estão na **mesma rede Wi-Fi**
- Tente aumentar o brilho da tela do Mac
- No Expo Go, toque em "Enter URL manually" e digite o endereço que aparece abaixo do QR Code

### "O app não carrega no celular"
- Verifique a conexão Wi-Fi
- Desligue VPN se estiver ativa
- Feche e abra o Expo Go novamente
- No Mac, pressione Ctrl+C no Terminal e rode `./INICIAR_APP.command` novamente

### "Erro ao instalar dependências"
- Verifique sua conexão com a internet
- Tente novamente (às vezes falha na primeira tentativa)

---

## 🛑 Como Parar o Servidor

No Terminal do Mac, pressione **Ctrl+C** (Control + C)

---

## 📞 Suporte

Se tiver problemas, anote a mensagem de erro exata que aparece e reporte no chat.

---

## 🎯 Próximos Passos Após Testar

Depois de validar o aplicativo:
1. Reporte bugs ou melhorias necessárias
2. Solicite ajustes de interface
3. Peça novas funcionalidades

Bons testes! 🚀
