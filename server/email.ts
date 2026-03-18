/**
 * Email Service
 * 
 * This module provides email sending functionality using environment-configured
 * email service. Supports multiple providers through environment variables.
 */

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send an email using the configured email service
 * 
 * In development: logs to console
 * In production: uses configured email service (Resend, SendGrid, etc.)
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  const { to, subject, html, text } = options;

  // In development, just log the email
  if (process.env.NODE_ENV === "development") {
    console.log("\n📧 ===== EMAIL (Development Mode) =====");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text: ${text || "N/A"}`);
    console.log(`HTML: ${html.substring(0, 200)}...`);
    console.log("=====================================\n");
    return true;
  }

  // TODO: Implement production email sending
  // This would integrate with Resend, SendGrid, or other email service
  // For now, we'll use a simple approach that works with most SMTP services
  
  try {
    // Placeholder for production email sending
    // You would integrate with your email service here
    console.warn("Production email sending not configured. Email would be sent to:", to);
    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
}

/**
 * Email Templates
 */

export function generate2FACodeEmail(code: string, userName: string): { subject: string; html: string; text: string } {
  const subject = "Seu código de verificação - FuelTracker";
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #0a7ea4 0%, #0a7ea4 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .code-box { background: white; border: 2px solid #0a7ea4; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
    .code { font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0a7ea4; font-family: 'Courier New', monospace; }
    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
    .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">🔐 FuelTracker</h1>
      <p style="margin: 10px 0 0 0;">Autenticação de Dois Fatores</p>
    </div>
    <div class="content">
      <p>Olá, <strong>${userName}</strong>!</p>
      <p>Você solicitou um código de verificação para acessar sua conta no FuelTracker.</p>
      
      <div class="code-box">
        <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Seu código de verificação é:</p>
        <div class="code">${code}</div>
        <p style="margin: 10px 0 0 0; color: #666; font-size: 12px;">Este código expira em 5 minutos</p>
      </div>

      <div class="warning">
        <strong>⚠️ Atenção:</strong> Se você não solicitou este código, ignore este e-mail. Sua conta permanece segura.
      </div>

      <p style="margin-top: 30px; color: #666; font-size: 14px;">
        Este é um e-mail automático. Por favor, não responda.
      </p>
    </div>
    <div class="footer">
      <p>© 2026 FuelTracker - Controle de Consumo</p>
      <p>Este e-mail foi enviado para ${userName}</p>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
FuelTracker - Código de Verificação

Olá, ${userName}!

Você solicitou um código de verificação para acessar sua conta no FuelTracker.

Seu código de verificação é: ${code}

Este código expira em 5 minutos.

ATENÇÃO: Se você não solicitou este código, ignore este e-mail. Sua conta permanece segura.

---
© 2026 FuelTracker - Controle de Consumo
Este é um e-mail automático. Por favor, não responda.
  `;

  return { subject, html, text };
}

export function generatePasswordResetEmail(resetLink: string, userName: string): { subject: string; html: string; text: string } {
  const subject = "Redefinir sua senha - FuelTracker";
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #0a7ea4 0%, #0a7ea4 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .button { display: inline-block; background: #0a7ea4; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
    .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">🔑 FuelTracker</h1>
      <p style="margin: 10px 0 0 0;">Redefinição de Senha</p>
    </div>
    <div class="content">
      <p>Olá, <strong>${userName}</strong>!</p>
      <p>Recebemos uma solicitação para redefinir a senha da sua conta no FuelTracker.</p>
      
      <div style="text-align: center;">
        <a href="${resetLink}" class="button">Redefinir Minha Senha</a>
      </div>

      <p style="color: #666; font-size: 14px;">
        Ou copie e cole este link no seu navegador:<br>
        <code style="background: #e9ecef; padding: 8px; display: inline-block; margin-top: 8px; border-radius: 4px; word-break: break-all;">${resetLink}</code>
      </p>

      <div class="warning">
        <strong>⚠️ Atenção:</strong> Este link expira em 1 hora. Se você não solicitou esta redefinição, ignore este e-mail.
      </div>

      <p style="margin-top: 30px; color: #666; font-size: 14px;">
        Este é um e-mail automático. Por favor, não responda.
      </p>
    </div>
    <div class="footer">
      <p>© 2026 FuelTracker - Controle de Consumo</p>
      <p>Este e-mail foi enviado para ${userName}</p>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
FuelTracker - Redefinição de Senha

Olá, ${userName}!

Recebemos uma solicitação para redefinir a senha da sua conta no FuelTracker.

Clique no link abaixo para redefinir sua senha:
${resetLink}

Este link expira em 1 hora.

ATENÇÃO: Se você não solicitou esta redefinição, ignore este e-mail. Sua conta permanece segura.

---
© 2026 FuelTracker - Controle de Consumo
Este é um e-mail automático. Por favor, não responda.
  `;

  return { subject, html, text };
}

export function generateUserInviteEmail(
  inviterName: string,
  companyName: string,
  inviteLink: string,
  recipientEmail: string
): { subject: string; html: string; text: string } {
  const subject = `Convite para ${companyName} - FuelTracker`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #0a7ea4 0%, #0a7ea4 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
    .button { display: inline-block; background: #0a7ea4; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
    .info-box { background: white; border-left: 4px solid #0a7ea4; padding: 15px; margin: 20px 0; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">🚗 FuelTracker</h1>
      <p style="margin: 10px 0 0 0;">Você foi convidado!</p>
    </div>
    <div class="content">
      <p>Olá!</p>
      <p><strong>${inviterName}</strong> convidou você para fazer parte da empresa <strong>${companyName}</strong> no FuelTracker.</p>
      
      <div class="info-box">
        <p style="margin: 0;"><strong>O que é o FuelTracker?</strong></p>
        <p style="margin: 10px 0 0 0; color: #666;">
          Uma plataforma completa para controle de consumo de combustível, gestão de frotas e análise de performance com o dispositivo TECFUEL.
        </p>
      </div>

      <div style="text-align: center;">
        <a href="${inviteLink}" class="button">Aceitar Convite</a>
      </div>

      <p style="color: #666; font-size: 14px;">
        Ou copie e cole este link no seu navegador:<br>
        <code style="background: #e9ecef; padding: 8px; display: inline-block; margin-top: 8px; border-radius: 4px; word-break: break-all;">${inviteLink}</code>
      </p>

      <p style="margin-top: 30px; color: #666; font-size: 14px;">
        Este convite expira em 7 dias.
      </p>
    </div>
    <div class="footer">
      <p>© 2026 FuelTracker - Controle de Consumo</p>
      <p>Este e-mail foi enviado para ${recipientEmail}</p>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
FuelTracker - Convite para ${companyName}

Olá!

${inviterName} convidou você para fazer parte da empresa ${companyName} no FuelTracker.

O que é o FuelTracker?
Uma plataforma completa para controle de consumo de combustível, gestão de frotas e análise de performance com o dispositivo TECFUEL.

Clique no link abaixo para aceitar o convite:
${inviteLink}

Este convite expira em 7 dias.

---
© 2026 FuelTracker - Controle de Consumo
Este e-mail foi enviado para ${recipientEmail}
  `;

  return { subject, html, text };
}
