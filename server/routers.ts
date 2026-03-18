import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { supabase } from "./db-supabase";

export const appRouter = router({
  auth: router({
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
        })
      )
      .mutation(async ({ input }) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: input.email,
          password: input.password,
        });

        if (error) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: error.message,
          });
        }

        if (!data.user || !data.session) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Login failed",
          });
        }

        const { data: profile } = await supabase
          .from("user_profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        const { data: companyMember } = await supabase
          .from("company_members")
          .select("*, companies(*)")
          .eq("user_id", data.user.id)
          .maybeSingle();

        return {
          user: {
            id: data.user.id,
            email: data.user.email,
            name: profile?.name || null,
          },
          session: {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_at: data.session.expires_at,
          },
          company: companyMember?.companies || null,
          role: companyMember?.role || null,
        };
      }),

    signup: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
          name: z.string().min(1),
          companyName: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: input.email,
          password: input.password,
        });

        if (authError || !authData.user) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: authError?.message || "Signup failed",
          });
        }

        const { error: profileError } = await supabase
          .from("user_profiles")
          .insert({
            id: authData.user.id,
            email: input.email,
            name: input.name,
          });

        if (profileError) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create user profile",
          });
        }

        const { data: company, error: companyError } = await supabase
          .from("companies")
          .insert({ name: input.companyName })
          .select()
          .single();

        if (companyError || !company) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create company",
          });
        }

        const { error: memberError } = await supabase
          .from("company_members")
          .insert({
            company_id: company.id,
            user_id: authData.user.id,
            role: "admin",
          });

        if (memberError) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to add user to company",
          });
        }

        return {
          user: {
            id: authData.user.id,
            email: input.email,
            name: input.name,
          },
          company,
        };
      }),

    logout: publicProcedure.mutation(async () => {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Logout failed",
        });
      }
      return { success: true };
    }),

    me: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Not authenticated",
        });
      }

      const { data: profile } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", ctx.user.id)
        .maybeSingle();

      const { data: companyMember } = await supabase
        .from("company_members")
        .select("*, companies(*)")
        .eq("user_id", ctx.user.id)
        .maybeSingle();

      return {
        user: {
          id: ctx.user.id,
          email: ctx.user.email,
          name: profile?.name || null,
        },
        company: companyMember?.companies || null,
        role: companyMember?.role || null,
      };
    }),
  }),

  users: router({
    list: protectedProcedure
      .input(z.object({ companyId: z.string() }).optional())
      .query(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data: member } = await supabase
          .from("company_members")
          .select("company_id, role")
          .eq("user_id", ctx.user.id)
          .maybeSingle();

        if (!member) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "User is not a member of any company",
          });
        }

        const companyId = input?.companyId || member.company_id;

        const { data: members } = await supabase
          .from("company_members")
          .select("user_id, role, joined_at, user_profiles(name, email)")
          .eq("company_id", companyId);

        if (!members) return [];

        return members.map((m: any) => ({
          userId: m.user_id,
          userName: m.user_profiles?.name || "Unknown",
          userEmail: m.user_profiles?.email || "unknown@email.com",
          role: m.role,
          joinedAt: m.joined_at,
        }));
      }),

    invite: protectedProcedure
      .input(
        z.object({
          email: z.string().email(),
          role: z.enum(["admin", "member", "viewer"]),
          companyId: z.string(),
          invitedBy: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data: member } = await supabase
          .from("company_members")
          .select("role")
          .eq("user_id", ctx.user.id)
          .eq("company_id", input.companyId)
          .maybeSingle();

        if (!member || member.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can invite users",
          });
        }

        const { generateInviteToken } = await import("../lib/crypto-utils");
        const token = await generateInviteToken();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        const { data, error } = await supabase
          .from("invites")
          .insert({
            company_id: input.companyId,
            email: input.email,
            role: input.role,
            invited_by: input.invitedBy,
            token,
            expires_at: expiresAt.toISOString(),
          })
          .select()
          .single();

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create invite",
          });
        }

        return data;
      }),

    updateRole: protectedProcedure
      .input(
        z.object({
          companyId: z.string(),
          userId: z.string(),
          role: z.enum(["admin", "member", "viewer"]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data: member } = await supabase
          .from("company_members")
          .select("role")
          .eq("user_id", ctx.user.id)
          .eq("company_id", input.companyId)
          .maybeSingle();

        if (!member || member.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can update roles",
          });
        }

        const { error } = await supabase
          .from("company_members")
          .update({ role: input.role })
          .eq("company_id", input.companyId)
          .eq("user_id", input.userId);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to update role",
          });
        }

        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ companyId: z.string(), userId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data: member } = await supabase
          .from("company_members")
          .select("role")
          .eq("user_id", ctx.user.id)
          .eq("company_id", input.companyId)
          .maybeSingle();

        if (!member || member.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can remove users",
          });
        }

        const { error } = await supabase
          .from("company_members")
          .delete()
          .eq("company_id", input.companyId)
          .eq("user_id", input.userId);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to remove user",
          });
        }

        return { success: true };
      }),
  }),

  assets: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Not authenticated",
        });
      }

      const { data: member } = await supabase
        .from("company_members")
        .select("company_id")
        .eq("user_id", ctx.user.id)
        .maybeSingle();

      if (!member) {
        return [];
      }

      const { data } = await supabase
        .from("assets")
        .select("*")
        .eq("company_id", member.company_id)
        .order("created_at", { ascending: false });

      return data || [];
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          code: z.string().min(1),
          type: z.enum(["vehicle", "machine", "other"]),
          brand: z.string().optional(),
          model: z.string().optional(),
          year: z.number().optional(),
          plate: z.string().optional(),
          serialNumber: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data: member } = await supabase
          .from("company_members")
          .select("company_id")
          .eq("user_id", ctx.user.id)
          .maybeSingle();

        if (!member) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "User is not a member of any company",
          });
        }

        const { data, error } = await supabase
          .from("assets")
          .insert({
            ...input,
            company_id: member.company_id,
            created_by: ctx.user.id,
          })
          .select()
          .single();

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message,
          });
        }

        return data;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.string(),
          name: z.string().min(1).optional(),
          code: z.string().min(1).optional(),
          type: z.enum(["vehicle", "machine", "other"]).optional(),
          brand: z.string().optional(),
          model: z.string().optional(),
          year: z.number().optional(),
          plate: z.string().optional(),
          serialNumber: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { id, ...updates } = input;

        const { data, error } = await supabase
          .from("assets")
          .update(updates)
          .eq("id", id)
          .select()
          .single();

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message,
          });
        }

        return data;
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { error } = await supabase
          .from("assets")
          .delete()
          .eq("id", input.id);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message,
          });
        }

        return { success: true };
      }),
  }),

  measurements: router({
    list: protectedProcedure
      .input(
        z
          .object({
            assetId: z.string().optional(),
            limit: z.number().optional(),
          })
          .optional()
      )
      .query(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        let query = supabase
          .from("measurements")
          .select("*, assets(*)")
          .order("timestamp", { ascending: false });

        if (input?.assetId) {
          query = query.eq("asset_id", input.assetId);
        }

        if (input?.limit) {
          query = query.limit(input.limit);
        }

        const { data } = await query;
        return data || [];
      }),

    create: protectedProcedure
      .input(
        z.object({
          assetId: z.string(),
          kilometers: z.number(),
          liters: z.number(),
          consumption: z.number(),
          usedTecfuel: z.boolean(),
          notes: z.string().optional(),
          weight: z.string().optional(),
          route: z.string().optional(),
          weatherConditions: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data, error } = await supabase
          .from("measurements")
          .insert({
            asset_id: input.assetId,
            kilometers: input.kilometers,
            liters: input.liters,
            consumption: input.consumption,
            used_tecfuel: input.usedTecfuel,
            notes: input.notes,
            weight: input.weight,
            route: input.route,
            weather_conditions: input.weatherConditions,
            created_by: ctx.user.id,
          })
          .select()
          .single();

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message,
          });
        }

        return data;
      }),
  }),

  sessions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Not authenticated",
        });
      }

      const { data } = await supabase
        .from("active_sessions")
        .select("*")
        .eq("user_id", ctx.user.id)
        .order("last_activity", { ascending: false });

      return data || [];
    }),

    revoke: protectedProcedure
      .input(z.object({ sessionId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { error } = await supabase
          .from("active_sessions")
          .delete()
          .eq("id", input.sessionId)
          .eq("user_id", ctx.user.id);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message,
          });
        }

        return { success: true };
      }),
  }),

  passwordReset: router({
    request: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
          redirectTo: 'fueltracker://reset-password',
        });

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message,
          });
        }

        return { success: true };
      }),
  }),

  userRequests: router({
    listPending: protectedProcedure
      .input(z.object({ companyId: z.string() }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { data: member } = await supabase
          .from("company_members")
          .select("role")
          .eq("user_id", ctx.user.id)
          .eq("company_id", input.companyId)
          .maybeSingle();

        if (!member || member.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only admins can view requests",
          });
        }

        const { data } = await supabase
          .from("user_requests")
          .select("*")
          .eq("company_id", input.companyId)
          .eq("status", "pending")
          .order("created_at", { ascending: false });

        return data || [];
      }),

    approve: protectedProcedure
      .input(z.object({ requestId: z.string(), reviewedBy: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { error } = await supabase
          .from("user_requests")
          .update({
            status: "approved",
            reviewed_by: input.reviewedBy,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", input.requestId);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to approve request",
          });
        }

        return { success: true };
      }),

    reject: protectedProcedure
      .input(z.object({ requestId: z.string(), reviewedBy: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const { error } = await supabase
          .from("user_requests")
          .update({
            status: "rejected",
            reviewed_by: input.reviewedBy,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", input.requestId);

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to reject request",
          });
        }

        return { success: true };
      }),
  }),

  twoFactor: router({
    generate: protectedProcedure
      .input(z.object({ userId: z.string() }))
      .mutation(async ({ input }) => {
        const { generate2FACode } = await import("../lib/crypto-utils");
        const code = await generate2FACode();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        const { error } = await supabase.from("two_factor_codes").insert({
          user_id: input.userId,
          code,
          expires_at: expiresAt.toISOString(),
        });

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to generate code",
          });
        }

        return { success: true, code };
      }),

    verify: protectedProcedure
      .input(z.object({ userId: z.string(), code: z.string() }))
      .mutation(async ({ input }) => {
        const { data } = await supabase
          .from("two_factor_codes")
          .select("*")
          .eq("user_id", input.userId)
          .eq("code", input.code)
          .gte("expires_at", new Date().toISOString())
          .maybeSingle();

        if (!data) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or expired code",
          });
        }

        await supabase
          .from("two_factor_codes")
          .delete()
          .eq("id", data.id);

        return { success: true };
      }),
  }),

  loginHistory: router({
    list: protectedProcedure
      .input(z.object({ userId: z.string() }).optional())
      .query(async ({ input, ctx }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          });
        }

        const userId = input?.userId || ctx.user.id;

        const { data } = await supabase
          .from("login_history")
          .select("*")
          .eq("user_id", userId)
          .order("login_at", { ascending: false })
          .limit(50);

        if (!data) return [];

        return data.map((log: any) => ({
          id: log.id,
          loginAt: log.login_at,
          ipAddress: log.ip_address || null,
          deviceType: log.device_type || null,
          deviceName: log.device_name || null,
          success: log.success ?? true,
          failureReason: log.failure_reason || null,
        }));
      }),
  }),
});

export type AppRouter = typeof appRouter;
