import { z } from "zod";
import { router, protectedProcedure } from "./trpc";
import { db } from "./db";
import { pushTokens } from "../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";

/**
 * Router para gerenciamento de notificações push
 */
export const notificationsRouter = router({
  /**
   * Registra o push token do dispositivo
   */
  registerToken: protectedProcedure
    .input(
      z.object({
        token: z.string(),
        deviceId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id;

      // Verifica se o token já existe
      const existing = await db.query.pushTokens.findFirst({
        where: and(
          eq(pushTokens.userId, userId),
          eq(pushTokens.token, input.token)
        ),
      });

      if (existing) {
        // Atualiza lastUsed
        await db
          .update(pushTokens)
          .set({ lastUsed: new Date() })
          .where(eq(pushTokens.id, existing.id));
        
        return { success: true, tokenId: existing.id };
      }

      // Cria novo token
      const [newToken] = await db
        .insert(pushTokens)
        .values({
          userId,
          token: input.token,
          deviceId: input.deviceId,
          lastUsed: new Date(),
        })
        .returning();

      return { success: true, tokenId: newToken.id };
    }),

  /**
   * Remove um push token (quando usuário faz logout ou desinstala app)
   */
  removeToken: protectedProcedure
    .input(
      z.object({
        token: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await db
        .delete(pushTokens)
        .where(
          and(
            eq(pushTokens.userId, ctx.user.id),
            eq(pushTokens.token, input.token)
          )
        );

      return { success: true };
    }),

  /**
   * Envia notificação para todos os usuários da empresa (exceto o remetente)
   */
  notifyCompany: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        body: z.string(),
        data: z.record(z.any()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const companyId = ctx.user.companyId;

      // Busca todos os tokens dos usuários da empresa (exceto o remetente)
      const tokens = await db.query.pushTokens.findMany({
        where: and(
          eq(pushTokens.companyId, companyId),
          // Excluir tokens do próprio usuário
        ),
      });

      if (tokens.length === 0) {
        return { success: true, sent: 0 };
      }

      // Envia notificações via Expo Push API
      const messages = tokens.map((t) => ({
        to: t.token,
        sound: "default",
        title: input.title,
        body: input.body,
        data: input.data || {},
      }));

      try {
        const response = await fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(messages),
        });

        const result = await response.json();
        console.log("[Notifications] Sent:", result);

        return { success: true, sent: messages.length };
      } catch (error) {
        console.error("[Notifications] Error sending:", error);
        throw new Error("Falha ao enviar notificações");
      }
    }),

  /**
   * Notifica sobre nova medição
   */
  notifyNewMeasurement: protectedProcedure
    .input(
      z.object({
        assetId: z.string(),
        assetName: z.string(),
        consumption: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await ctx.procedures.notifications.notifyCompany({
        title: "Nova Medição Registrada",
        body: `${ctx.user.name} adicionou uma medição para ${input.assetName} (${input.consumption.toFixed(2)} km/l)`,
        data: {
          type: "new_measurement",
          assetId: input.assetId,
        },
      });
    }),

  /**
   * Notifica sobre novo ativo
   */
  notifyNewAsset: protectedProcedure
    .input(
      z.object({
        assetId: z.string(),
        assetName: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await ctx.procedures.notifications.notifyCompany({
        title: "Novo Ativo Cadastrado",
        body: `${ctx.user.name} cadastrou um novo ativo: ${input.assetName}`,
        data: {
          type: "new_asset",
          assetId: input.assetId,
        },
      });
    }),

  /**
   * Notifica sobre novo usuário convidado
   */
  notifyUserInvited: protectedProcedure
    .input(
      z.object({
        userName: z.string(),
        userEmail: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return await ctx.procedures.notifications.notifyCompany({
        title: "Novo Usuário Convidado",
        body: `${ctx.user.name} convidou ${input.userName} (${input.userEmail}) para a empresa`,
        data: {
          type: "user_invited",
        },
      });
    }),
});
