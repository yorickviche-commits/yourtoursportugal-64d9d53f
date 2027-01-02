export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action_type: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      agent_activity_log: {
        Row: {
          actioned_at: string | null
          actioned_by: string | null
          agent_id: string
          created_at: string | null
          event_detail: Json | null
          event_summary: string
          event_type: string
          id: string
          related_entity: string | null
          requires_action: boolean | null
        }
        ComputedFields: never
        Insert: {
          actioned_at?: string | null
          actioned_by?: string | null
          agent_id: string
          created_at?: string | null
          event_detail?: Json | null
          event_summary: string
          event_type: string
          id?: string
          related_entity?: string | null
          requires_action?: boolean | null
        }
        Update: {
          actioned_at?: string | null
          actioned_by?: string | null
          agent_id?: string
          created_at?: string | null
          event_detail?: Json | null
          event_summary?: string
          event_type?: string
          id?: string
          related_entity?: string | null
          requires_action?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_activity_log_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["agent_id"]
          },
        ]
      }
      agent_api_keys: {
        Row: {
          agent_label: string
          agent_user_id: string | null
          calls_day: string
          calls_today: number
          created_at: string
          created_by: string | null
          daily_call_limit: number
          expires_at: string
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          model: string | null
          name: string
          revoked_at: string | null
          rotated_from: string | null
          scopes: string[]
        }
        ComputedFields: never
        Insert: {
          agent_label: string
          agent_user_id?: string | null
          calls_day?: string
          calls_today?: number
          created_at?: string
          created_by?: string | null
          daily_call_limit?: number
          expires_at?: string
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          model?: string | null
          name: string
          revoked_at?: string | null
          rotated_from?: string | null
          scopes?: string[]
        }
        Update: {
          agent_label?: string
          agent_user_id?: string | null
          calls_day?: string
          calls_today?: number
          created_at?: string
          created_by?: string | null
          daily_call_limit?: number
          expires_at?: string
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          model?: string | null
          name?: string
          revoked_at?: string | null
          rotated_from?: string | null
          scopes?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "agent_api_keys_rotated_from_fkey"
            columns: ["rotated_from"]
            isOneToOne: false
            referencedRelation: "agent_api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_departments: {
        Row: {
          code: string
          created_at: string
          id: string
          mailbox: string | null
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          mailbox?: string | null
          name: string
          sort_order?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          mailbox?: string | null
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      agent_notifications: {
        Row: {
          agent_name: string
          body: string
          created_at: string
          dismissed_at: string | null
          entity_id: string | null
          entity_ref: string | null
          entity_type: string | null
          id: string
          metadata: NonNullable<Json>
          priority: string
          read_at: string | null
          title: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_name?: string
          body: string
          created_at?: string
          dismissed_at?: string | null
          entity_id?: string | null
          entity_ref?: string | null
          entity_type?: string | null
          id?: string
          metadata?: NonNullable<Json>
          priority?: string
          read_at?: string | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          agent_name?: string
          body?: string
          created_at?: string
          dismissed_at?: string | null
          entity_id?: string | null
          entity_ref?: string | null
          entity_type?: string | null
          id?: string
          metadata?: NonNullable<Json>
          priority?: string
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      agent_runs: {
        Row: {
          agent_label: string | null
          created_by: string | null
          error: string | null
          finished_at: string | null
          id: string
          lead_code: string | null
          lead_id: string | null
          started_at: string
          status: string
          summary: string | null
          task_code: string | null
          task_id: string | null
          tool_name: string | null
        }
        ComputedFields: never
        Insert: {
          agent_label?: string | null
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          lead_code?: string | null
          lead_id?: string | null
          started_at?: string
          status?: string
          summary?: string | null
          task_code?: string | null
          task_id?: string | null
          tool_name?: string | null
        }
        Update: {
          agent_label?: string | null
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          lead_code?: string | null
          lead_id?: string | null
          started_at?: string
          status?: string
          summary?: string | null
          task_code?: string | null
          task_id?: string | null
          tool_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_status: {
        Row: {
          agent_id: string
          current_entity: string | null
          current_task: string | null
          id: string
          started_at: string | null
          status: string
          updated_at: string | null
          waiting_for: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          current_entity?: string | null
          current_task?: string | null
          id?: string
          started_at?: string | null
          status?: string
          updated_at?: string | null
          waiting_for?: string | null
        }
        Update: {
          agent_id?: string
          current_entity?: string | null
          current_task?: string | null
          id?: string
          started_at?: string | null
          status?: string
          updated_at?: string | null
          waiting_for?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_status_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: true
            referencedRelation: "ai_agents"
            referencedColumns: ["agent_id"]
          },
        ]
      }
      agent_task_drafts: {
        Row: {
          action_type: string
          agent_id: string | null
          amount_eur: number | null
          auto_advance_stage: boolean
          auto_complete_task: boolean
          ceo_approval_id: string | null
          created_at: string
          error_message: string | null
          evidence: Json | null
          executed_at: string | null
          execution_result: Json | null
          id: string
          lead_id: string | null
          nethunt_record_id: string | null
          nethunt_task_id: string | null
          origin: string
          payload: NonNullable<Json>
          payload_approved: Json | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          stage_code: string | null
          status: string
          summary: string | null
          task_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_type?: string
          agent_id?: string | null
          amount_eur?: number | null
          auto_advance_stage?: boolean
          auto_complete_task?: boolean
          ceo_approval_id?: string | null
          created_at?: string
          error_message?: string | null
          evidence?: Json | null
          executed_at?: string | null
          execution_result?: Json | null
          id?: string
          lead_id?: string | null
          nethunt_record_id?: string | null
          nethunt_task_id?: string | null
          origin?: string
          payload?: NonNullable<Json>
          payload_approved?: Json | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          stage_code?: string | null
          status?: string
          summary?: string | null
          task_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          action_type?: string
          agent_id?: string | null
          amount_eur?: number | null
          auto_advance_stage?: boolean
          auto_complete_task?: boolean
          ceo_approval_id?: string | null
          created_at?: string
          error_message?: string | null
          evidence?: Json | null
          executed_at?: string | null
          execution_result?: Json | null
          id?: string
          lead_id?: string | null
          nethunt_record_id?: string | null
          nethunt_task_id?: string | null
          origin?: string
          payload?: NonNullable<Json>
          payload_approved?: Json | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          stage_code?: string | null
          status?: string
          summary?: string | null
          task_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_task_drafts_ceo_approval_id_fkey"
            columns: ["ceo_approval_id"]
            isOneToOne: false
            referencedRelation: "ceo_approval_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_task_drafts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_task_drafts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "agent_task_drafts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "agent_task_drafts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "agent_task_drafts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "agent_task_drafts_stage_code_fkey"
            columns: ["stage_code"]
            isOneToOne: false
            referencedRelation: "nethunt_stage_codes"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "agent_task_drafts_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_task_drafts_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["task_id"]
          },
        ]
      }
      agent_task_tools: {
        Row: {
          access: string
          id: string
          task_id: string
          tool: string
        }
        ComputedFields: never
        Insert: {
          access?: string
          id?: string
          task_id: string
          tool: string
        }
        Update: {
          access?: string
          id?: string
          task_id?: string
          tool?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_task_tools_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agent_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_tasks: {
        Row: {
          agent_id: string
          cadence: string | null
          code: string
          created_at: string
          human_role: string | null
          id: string
          last_run_at: string | null
          level_ceiling: number
          level_current: number
          name: string
          replaces: string | null
          skill: string | null
          sop_url: string | null
          sort_order: number
          status: string
          tools: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          cadence?: string | null
          code: string
          created_at?: string
          human_role?: string | null
          id?: string
          last_run_at?: string | null
          level_ceiling?: number
          level_current?: number
          name: string
          replaces?: string | null
          skill?: string | null
          sop_url?: string | null
          sort_order?: number
          status?: string
          tools?: string[]
          updated_at?: string
        }
        Update: {
          agent_id?: string
          cadence?: string | null
          code?: string
          created_at?: string
          human_role?: string | null
          id?: string
          last_run_at?: string | null
          level_ceiling?: number
          level_current?: number
          name?: string
          replaces?: string | null
          skill?: string | null
          sop_url?: string | null
          sort_order?: number
          status?: string
          tools?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_tasks_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agents: {
        Row: {
          backup_name: string | null
          code: string
          created_at: string
          department_id: string | null
          id: string
          kind: string
          name: string
          objective: string | null
          owner_name: string | null
          parent_agent_id: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_name?: string | null
          code: string
          created_at?: string
          department_id?: string | null
          id?: string
          kind?: string
          name: string
          objective?: string | null
          owner_name?: string | null
          parent_agent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          backup_name?: string | null
          code?: string
          created_at?: string
          department_id?: string | null
          id?: string
          kind?: string
          name?: string
          objective?: string | null
          owner_name?: string | null
          parent_agent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agents_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "agent_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agents_parent_agent_id_fkey"
            columns: ["parent_agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_action_queue: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_label: string
          error: string | null
          executed_at: string | null
          execution_state: string
          execution_token: string | null
          id: string
          idempotency_key: string | null
          lead_code: string | null
          lead_id: string | null
          payload: NonNullable<Json>
          payload_approved: Json | null
          result: Json | null
          retry_safe: boolean
          reviewed_at: string | null
          reviewed_by: string | null
          scheduled_for: string | null
          status: string
          subtitle: string | null
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_label?: string
          error?: string | null
          executed_at?: string | null
          execution_state?: string
          execution_token?: string | null
          id?: string
          idempotency_key?: string | null
          lead_code?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          payload_approved?: Json | null
          result?: Json | null
          retry_safe?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          scheduled_for?: string | null
          status?: string
          subtitle?: string | null
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_label?: string
          error?: string | null
          executed_at?: string | null
          execution_state?: string
          execution_token?: string | null
          id?: string
          idempotency_key?: string | null
          lead_code?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          payload_approved?: Json | null
          result?: Json | null
          retry_safe?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          scheduled_for?: string | null
          status?: string
          subtitle?: string | null
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_action_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_action_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ai_action_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ai_action_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ai_action_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          agent_id: string
          character_color: string | null
          created_at: string | null
          desk_position: Json | null
          display_name: string
          id: string
          is_active: boolean | null
          role_description: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          character_color?: string | null
          created_at?: string | null
          desk_position?: Json | null
          display_name: string
          id?: string
          is_active?: boolean | null
          role_description?: string | null
        }
        Update: {
          agent_id?: string
          character_color?: string | null
          created_at?: string | null
          desk_position?: Json | null
          display_name?: string
          id?: string
          is_active?: boolean | null
          role_description?: string | null
        }
        Relationships: []
      }
      ai_usage_events: {
        Row: {
          actor_email: string | null
          agent_label: string | null
          calls: number
          cost_usd: number | null
          created_at: string
          ended_at: string | null
          id: string
          input_tokens: number | null
          last_heartbeat_at: string
          lead_code: string | null
          meta: NonNullable<Json>
          model: string | null
          output_tokens: number | null
          provider: string | null
          session_key: string | null
          source: string
          started_at: string
          status: string
          summary: string | null
          surface: string | null
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          agent_label?: string | null
          calls?: number
          cost_usd?: number | null
          created_at?: string
          ended_at?: string | null
          id?: string
          input_tokens?: number | null
          last_heartbeat_at?: string
          lead_code?: string | null
          meta?: NonNullable<Json>
          model?: string | null
          output_tokens?: number | null
          provider?: string | null
          session_key?: string | null
          source: string
          started_at?: string
          status?: string
          summary?: string | null
          surface?: string | null
        }
        Update: {
          actor_email?: string | null
          agent_label?: string | null
          calls?: number
          cost_usd?: number | null
          created_at?: string
          ended_at?: string | null
          id?: string
          input_tokens?: number | null
          last_heartbeat_at?: string
          lead_code?: string | null
          meta?: NonNullable<Json>
          model?: string | null
          output_tokens?: number | null
          provider?: string | null
          session_key?: string | null
          source?: string
          started_at?: string
          status?: string
          summary?: string | null
          surface?: string | null
        }
        Relationships: []
      }
      app_roles: {
        Row: {
          code: string
          created_at: string
          is_system: boolean
          label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_system?: boolean
          label: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          is_system?: boolean
          label?: string
          updated_at?: string
        }
        Relationships: []
      }
      approvals: {
        Row: {
          client_name: string | null
          created_at: string
          id: string
          lead_id: string | null
          priority: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
          submitted_at: string
          submitted_by: string | null
          summary: string | null
          title: string
          trip_id: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          created_at?: string
          id?: string
          lead_id?: string | null
          priority?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          submitted_at?: string
          submitted_by?: string | null
          summary?: string | null
          title?: string
          trip_id?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          client_name?: string | null
          created_at?: string
          id?: string
          lead_id?: string | null
          priority?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          submitted_at?: string
          submitted_by?: string | null
          summary?: string | null
          title?: string
          trip_id?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "approvals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approvals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "approvals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "approvals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "approvals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "approvals_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      bokun_events: {
        Row: {
          attempts: number
          confirmation_code: string | null
          created_at: string
          error_message: string | null
          event_id: string
          event_type: string
          headers: NonNullable<Json>
          id: string
          lead_id: string | null
          processed_at: string | null
          raw_payload: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          confirmation_code?: string | null
          created_at?: string
          error_message?: string | null
          event_id: string
          event_type: string
          headers?: NonNullable<Json>
          id?: string
          lead_id?: string | null
          processed_at?: string | null
          raw_payload?: NonNullable<Json>
          status?: string
        }
        Update: {
          attempts?: number
          confirmation_code?: string | null
          created_at?: string
          error_message?: string | null
          event_id?: string
          event_type?: string
          headers?: NonNullable<Json>
          id?: string
          lead_id?: string | null
          processed_at?: string | null
          raw_payload?: NonNullable<Json>
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bokun_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bokun_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "bokun_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "bokun_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "bokun_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      bokun_sync_state: {
        Row: {
          consecutive_failures: number
          cursor_at: string | null
          id: number
          last_error: string | null
          last_full_scan_at: string | null
          last_run_at: string | null
          last_success_at: string | null
          locked_until: string | null
          stale_alerted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          cursor_at?: string | null
          id?: number
          last_error?: string | null
          last_full_scan_at?: string | null
          last_run_at?: string | null
          last_success_at?: string | null
          locked_until?: string | null
          stale_alerted_at?: string | null
          updated_at?: string
        }
        Update: {
          consecutive_failures?: number
          cursor_at?: string | null
          id?: number
          last_error?: string | null
          last_full_scan_at?: string | null
          last_run_at?: string | null
          last_success_at?: string | null
          locked_until?: string | null
          stale_alerted_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      booking_emails_log: {
        Row: {
          body: string
          email_category: string | null
          id: string
          lead_id: string | null
          lead_operation_id: string | null
          operation_id: string | null
          sent_at: string
          sent_by: string | null
          subject: string
          supplier_email: string | null
          trip_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          email_category?: string | null
          id?: string
          lead_id?: string | null
          lead_operation_id?: string | null
          operation_id?: string | null
          sent_at?: string
          sent_by?: string | null
          subject: string
          supplier_email?: string | null
          trip_id?: string | null
        }
        Update: {
          body?: string
          email_category?: string | null
          id?: string
          lead_id?: string | null
          lead_operation_id?: string | null
          operation_id?: string | null
          sent_at?: string
          sent_by?: string | null
          subject?: string
          supplier_email?: string | null
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_emails_log_lead_operation_id_fkey"
            columns: ["lead_operation_id"]
            isOneToOne: false
            referencedRelation: "lead_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_emails_log_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "trip_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_formulas: {
        Row: {
          category: string
          created_at: string | null
          id: string
          notes: string | null
          text_en: string | null
          text_es: string | null
          text_pt: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          notes?: string | null
          text_en?: string | null
          text_es?: string | null
          text_pt?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          text_en?: string | null
          text_es?: string | null
          text_pt?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      calendar_event_links: {
        Row: {
          calendar_id: string
          created_at: string
          description: string | null
          end_at: string | null
          event_id: string
          html_link: string | null
          id: string
          lead_id: string
          link_source: string
          location: string | null
          start_at: string | null
          title: string | null
          unlinked: boolean
        }
        ComputedFields: never
        Insert: {
          calendar_id: string
          created_at?: string
          description?: string | null
          end_at?: string | null
          event_id: string
          html_link?: string | null
          id?: string
          lead_id: string
          link_source?: string
          location?: string | null
          start_at?: string | null
          title?: string | null
          unlinked?: boolean
        }
        Update: {
          calendar_id?: string
          created_at?: string
          description?: string | null
          end_at?: string | null
          event_id?: string
          html_link?: string | null
          id?: string
          lead_id?: string
          link_source?: string
          location?: string | null
          start_at?: string | null
          title?: string | null
          unlinked?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "calendar_event_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_event_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_event_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_event_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_event_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      calendar_event_snapshots: {
        Row: {
          attachments: Json | null
          color_id: string | null
          created_at: string
          day_date: string
          description: string | null
          google_event_id: string | null
          id: string
          lead_id: string
          raw: Json | null
          reason: string | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          color_id?: string | null
          created_at?: string
          day_date: string
          description?: string | null
          google_event_id?: string | null
          id?: string
          lead_id: string
          raw?: Json | null
          reason?: string | null
          summary?: string | null
        }
        Update: {
          attachments?: Json | null
          color_id?: string | null
          created_at?: string
          day_date?: string
          description?: string | null
          google_event_id?: string | null
          id?: string
          lead_id?: string
          raw?: Json | null
          reason?: string | null
          summary?: string | null
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          created_at: string
          day_date: string
          description: string | null
          details_synced_at: string | null
          end_at: string | null
          google_etag: string | null
          google_event_id: string | null
          google_updated_at: string | null
          html_link: string | null
          id: string
          last_payload_hash: string | null
          last_synced_at: string | null
          lead_id: string
          location: string | null
          manual_edit_detected_at: string | null
          protection_status: string
          start_at: string | null
          status: string | null
          sync_error: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_date: string
          description?: string | null
          details_synced_at?: string | null
          end_at?: string | null
          google_etag?: string | null
          google_event_id?: string | null
          google_updated_at?: string | null
          html_link?: string | null
          id?: string
          last_payload_hash?: string | null
          last_synced_at?: string | null
          lead_id: string
          location?: string | null
          manual_edit_detected_at?: string | null
          protection_status?: string
          start_at?: string | null
          status?: string | null
          sync_error?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_date?: string
          description?: string | null
          details_synced_at?: string | null
          end_at?: string | null
          google_etag?: string | null
          google_event_id?: string | null
          google_updated_at?: string | null
          html_link?: string | null
          id?: string
          last_payload_hash?: string | null
          last_synced_at?: string | null
          lead_id?: string
          location?: string | null
          manual_edit_detected_at?: string | null
          protection_status?: string
          start_at?: string | null
          status?: string | null
          sync_error?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      calendar_migration_items: {
        Row: {
          calendar_id: string
          classification: string
          day_date: string | null
          description: string | null
          extracted: Json | null
          google_event_id: string
          html_link: string | null
          lead_id: string | null
          raw: Json | null
          scanned_at: string
          status: string
          summary: string | null
          updated_at: string
          yt_ref: string | null
        }
        ComputedFields: never
        Insert: {
          calendar_id: string
          classification: string
          day_date?: string | null
          description?: string | null
          extracted?: Json | null
          google_event_id: string
          html_link?: string | null
          lead_id?: string | null
          raw?: Json | null
          scanned_at?: string
          status?: string
          summary?: string | null
          updated_at?: string
          yt_ref?: string | null
        }
        Update: {
          calendar_id?: string
          classification?: string
          day_date?: string | null
          description?: string | null
          extracted?: Json | null
          google_event_id?: string
          html_link?: string | null
          lead_id?: string | null
          raw?: Json | null
          scanned_at?: string
          status?: string
          summary?: string | null
          updated_at?: string
          yt_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_migration_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_migration_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_migration_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_migration_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "calendar_migration_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      ceo_approval_queue: {
        Row: {
          agent_id: string
          amount_eur: number | null
          approval_type: string
          created_at: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          description: string | null
          id: string
          lead_id: string | null
          payload: Json | null
          status: string | null
          title: string
          trip_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          amount_eur?: number | null
          approval_type: string
          created_at?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          description?: string | null
          id?: string
          lead_id?: string | null
          payload?: Json | null
          status?: string | null
          title: string
          trip_id?: string | null
        }
        Update: {
          agent_id?: string
          amount_eur?: number | null
          approval_type?: string
          created_at?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          description?: string | null
          id?: string
          lead_id?: string | null
          payload?: Json | null
          status?: string | null
          title?: string
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ceo_approval_queue_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["agent_id"]
          },
        ]
      }
      contacts: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          id: string
          lead_id: string | null
          name: string
          notes: string | null
          phone: string | null
          role: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          lead_id?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          lead_id?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      cost_items: {
        Row: {
          category: string
          created_at: string
          currency: string | null
          day_number: number
          description: string
          id: string
          margin_percent: number | null
          notes: string | null
          num_adults: number
          price_adults: number
          pricing_type: string
          quantity: number
          status: string
          supplier: string | null
          total_cost: number | null
          trip_id: string
          unit_cost: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          currency?: string | null
          day_number?: number
          description?: string
          id?: string
          margin_percent?: number | null
          notes?: string | null
          num_adults?: number
          price_adults?: number
          pricing_type?: string
          quantity?: number
          status?: string
          supplier?: string | null
          total_cost?: never
          trip_id: string
          unit_cost?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          currency?: string | null
          day_number?: number
          description?: string
          id?: string
          margin_percent?: number | null
          notes?: string | null
          num_adults?: number
          price_adults?: number
          pricing_type?: string
          quantity?: number
          status?: string
          supplier?: string | null
          total_cost?: never
          trip_id?: string
          unit_cost?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_items_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_saved_views: {
        Row: {
          created_at: string
          filters: NonNullable<Json>
          id: string
          name: string
          pipeline: string
          sort: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          name: string
          pipeline?: string
          sort?: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
          name?: string
          pipeline?: string
          sort?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      day_modules: {
        Row: {
          avg_rating: number | null
          canonical_text: string
          code: string
          created_at: string | null
          id: string
          name: string
          region: string
          segment_fit: string[]
          updated_at: string | null
          usage_count: number | null
          win_count: number | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number | null
          canonical_text: string
          code: string
          created_at?: string | null
          id?: string
          name: string
          region: string
          segment_fit?: string[]
          updated_at?: string | null
          usage_count?: number | null
          win_count?: number | null
        }
        Update: {
          avg_rating?: number | null
          canonical_text?: string
          code?: string
          created_at?: string | null
          id?: string
          name?: string
          region?: string
          segment_fit?: string[]
          updated_at?: string | null
          usage_count?: number | null
          win_count?: number | null
        }
        Relationships: []
      }
      decision_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          decision_id: string
          details: Json | null
          id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          decision_id: string
          details?: Json | null
          id?: string
          reason?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          decision_id?: string
          details?: Json | null
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "decision_events_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_sources: {
        Row: {
          decision_id: string
          source_id: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          decision_id: string
          source_id: string
          source_table: string
        }
        Update: {
          decision_id?: string
          source_id?: string
          source_table?: string
        }
        Relationships: [
          {
            foreignKeyName: "decision_sources_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
        ]
      }
      decisions: {
        Row: {
          agent_close_at: string | null
          agent_close_label: string | null
          agent_close_reason: string | null
          agent_dedupe: string | null
          candidate_reason: string | null
          candidate_rule: string | null
          checked_at: string | null
          checked_by_label: string | null
          checked_note: string | null
          close_params: NonNullable<Json>
          close_rule: string
          closed_reason: string | null
          created_at: string
          created_by_label: string | null
          decided_at: string | null
          decided_by: string | null
          decided_by_label: string | null
          dedupe_key: string
          executed_at: string | null
          execution_error: string | null
          execution_result: Json | null
          human_quote: string | null
          id: string
          kind: string
          lead_id: string | null
          prepared: NonNullable<Json>
          reopened_at: string | null
          scheduled_for: string | null
          side: string
          snooze_until: string | null
          source_id: string
          source_status: string | null
          source_table: string
          status: string
          title: string
          updated_at: string
          urgency: string | null
          via_chat: boolean
          why: string
          yt_ref: string | null
          decision_close_candidate: Json | null
        }
        ComputedFields: "decision_close_candidate"
        Insert: {
          agent_close_at?: string | null
          agent_close_label?: string | null
          agent_close_reason?: string | null
          agent_dedupe?: string | null
          candidate_reason?: string | null
          candidate_rule?: string | null
          checked_at?: string | null
          checked_by_label?: string | null
          checked_note?: string | null
          close_params?: NonNullable<Json>
          close_rule?: string
          closed_reason?: string | null
          created_at?: string
          created_by_label?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decided_by_label?: string | null
          dedupe_key: string
          executed_at?: string | null
          execution_error?: string | null
          execution_result?: Json | null
          human_quote?: string | null
          id?: string
          kind: string
          lead_id?: string | null
          prepared?: NonNullable<Json>
          reopened_at?: string | null
          scheduled_for?: string | null
          side: string
          snooze_until?: string | null
          source_id: string
          source_status?: string | null
          source_table: string
          status?: string
          title: string
          updated_at?: string
          urgency?: string | null
          via_chat?: boolean
          why: string
          yt_ref?: string | null
        }
        Update: {
          agent_close_at?: string | null
          agent_close_label?: string | null
          agent_close_reason?: string | null
          agent_dedupe?: string | null
          candidate_reason?: string | null
          candidate_rule?: string | null
          checked_at?: string | null
          checked_by_label?: string | null
          checked_note?: string | null
          close_params?: NonNullable<Json>
          close_rule?: string
          closed_reason?: string | null
          created_at?: string
          created_by_label?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decided_by_label?: string | null
          dedupe_key?: string
          executed_at?: string | null
          execution_error?: string | null
          execution_result?: Json | null
          human_quote?: string | null
          id?: string
          kind?: string
          lead_id?: string | null
          prepared?: NonNullable<Json>
          reopened_at?: string | null
          scheduled_for?: string | null
          side?: string
          snooze_until?: string | null
          source_id?: string
          source_status?: string | null
          source_table?: string
          status?: string
          title?: string
          updated_at?: string
          urgency?: string | null
          via_chat?: boolean
          why?: string
          yt_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "decisions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decisions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "decisions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "decisions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "decisions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      decisions_control: {
        Row: {
          activated_at: string | null
          activated_by: string | null
          auto_close_enabled: boolean
          last_reconciled_at: string | null
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          activated_by?: string | null
          auto_close_enabled?: boolean
          last_reconciled_at?: string | null
          singleton?: boolean
        }
        Update: {
          activated_at?: string | null
          activated_by?: string | null
          auto_close_enabled?: boolean
          last_reconciled_at?: string | null
          singleton?: boolean
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          file_name: string
          file_type: string | null
          file_url: string
          id: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      email_link_suggestions: {
        Row: {
          candidate_lead_ids: string[]
          created_at: string
          from_email: string | null
          gmail_message_id: string
          gmail_thread_id: string | null
          id: string
          mailbox: string
          reason: string | null
          rfc822_message_id: string | null
          sent_at: string | null
          snippet: string | null
          status: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          candidate_lead_ids?: string[]
          created_at?: string
          from_email?: string | null
          gmail_message_id: string
          gmail_thread_id?: string | null
          id?: string
          mailbox: string
          reason?: string | null
          rfc822_message_id?: string | null
          sent_at?: string | null
          snippet?: string | null
          status?: string
          subject?: string | null
        }
        Update: {
          candidate_lead_ids?: string[]
          created_at?: string
          from_email?: string | null
          gmail_message_id?: string
          gmail_thread_id?: string | null
          id?: string
          mailbox?: string
          reason?: string | null
          rfc822_message_id?: string | null
          sent_at?: string | null
          snippet?: string | null
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      email_links: {
        Row: {
          body_excerpt: string | null
          created_at: string
          direction: string | null
          from_email: string | null
          from_name: string | null
          gmail_message_id: string
          gmail_thread_id: string | null
          id: string
          lead_id: string
          link_source: string
          linked_by: string | null
          mailbox: string
          rfc822_message_id: string | null
          sent_at: string | null
          snippet: string | null
          subject: string | null
          to_emails: string[] | null
          unlinked: boolean
        }
        ComputedFields: never
        Insert: {
          body_excerpt?: string | null
          created_at?: string
          direction?: string | null
          from_email?: string | null
          from_name?: string | null
          gmail_message_id: string
          gmail_thread_id?: string | null
          id?: string
          lead_id: string
          link_source?: string
          linked_by?: string | null
          mailbox: string
          rfc822_message_id?: string | null
          sent_at?: string | null
          snippet?: string | null
          subject?: string | null
          to_emails?: string[] | null
          unlinked?: boolean
        }
        Update: {
          body_excerpt?: string | null
          created_at?: string
          direction?: string | null
          from_email?: string | null
          from_name?: string | null
          gmail_message_id?: string
          gmail_thread_id?: string | null
          id?: string
          lead_id?: string
          link_source?: string
          linked_by?: string | null
          mailbox?: string
          rfc822_message_id?: string | null
          sent_at?: string | null
          snippet?: string | null
          subject?: string | null
          to_emails?: string[] | null
          unlinked?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "email_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      finance_batch_items: {
        Row: {
          action: Database["public"]["Enums"]["finance_action"]
          batch_date: string
          created_at: string
          created_by: string | null
          evidence_urls: string[]
          executed_at: string | null
          execution_ref: string | null
          id: string
          lead_id: string | null
          payment_id: string | null
          proposed_payload: NonNullable<Json>
          rejection_note: string | null
          updated_at: string
          validated_at: string | null
          validated_by: string | null
          validation_status: Database["public"]["Enums"]["finance_validation"]
          yt_ref: string | null
        }
        ComputedFields: never
        Insert: {
          action: Database["public"]["Enums"]["finance_action"]
          batch_date?: string
          created_at?: string
          created_by?: string | null
          evidence_urls?: string[]
          executed_at?: string | null
          execution_ref?: string | null
          id?: string
          lead_id?: string | null
          payment_id?: string | null
          proposed_payload?: NonNullable<Json>
          rejection_note?: string | null
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
          validation_status?: Database["public"]["Enums"]["finance_validation"]
          yt_ref?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["finance_action"]
          batch_date?: string
          created_at?: string
          created_by?: string | null
          evidence_urls?: string[]
          executed_at?: string | null
          execution_ref?: string | null
          id?: string
          lead_id?: string | null
          payment_id?: string | null
          proposed_payload?: NonNullable<Json>
          rejection_note?: string | null
          updated_at?: string
          validated_at?: string | null
          validated_by?: string | null
          validation_status?: Database["public"]["Enums"]["finance_validation"]
          yt_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_batch_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_batch_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "finance_batch_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "finance_batch_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "finance_batch_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "finance_batch_items_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments_ledger"
            referencedColumns: ["id"]
          },
        ]
      }
      fse_drive_index: {
        Row: {
          category: string | null
          depth: number
          district: string | null
          drive_id: string
          id: string
          indexed_at: string
          mime_type: string
          name: string
          parent_drive_id: string | null
          path: string | null
          region: string | null
          supplier_name: string | null
          web_view_link: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          depth?: number
          district?: string | null
          drive_id: string
          id?: string
          indexed_at?: string
          mime_type: string
          name: string
          parent_drive_id?: string | null
          path?: string | null
          region?: string | null
          supplier_name?: string | null
          web_view_link?: string | null
        }
        Update: {
          category?: string | null
          depth?: number
          district?: string | null
          drive_id?: string
          id?: string
          indexed_at?: string
          mime_type?: string
          name?: string
          parent_drive_id?: string | null
          path?: string | null
          region?: string | null
          supplier_name?: string | null
          web_view_link?: string | null
        }
        Relationships: []
      }
      fse_supplier_flags: {
        Row: {
          category: string | null
          district: string | null
          has_protocol: boolean
          manual_override: boolean | null
          region: string | null
          supplier_drive_id: string
          supplier_name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          district?: string | null
          has_protocol?: boolean
          manual_override?: boolean | null
          region?: string | null
          supplier_drive_id: string
          supplier_name: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          district?: string | null
          has_protocol?: boolean
          manual_override?: boolean | null
          region?: string | null
          supplier_drive_id?: string
          supplier_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      fse_sync_state: {
        Row: {
          change_token: string | null
          id: number
          last_full_sync_at: string | null
          last_sync_at: string | null
          root_folder_id: string | null
        }
        ComputedFields: never
        Insert: {
          change_token?: string | null
          id?: number
          last_full_sync_at?: string | null
          last_sync_at?: string | null
          root_folder_id?: string | null
        }
        Update: {
          change_token?: string | null
          id?: number
          last_full_sync_at?: string | null
          last_sync_at?: string | null
          root_folder_id?: string | null
        }
        Relationships: []
      }
      gmail_label_mailboxes: {
        Row: {
          backfill_done: boolean
          enabled: boolean
          lock_until: string | null
          mailbox: string
        }
        ComputedFields: never
        Insert: {
          backfill_done?: boolean
          enabled?: boolean
          lock_until?: string | null
          mailbox: string
        }
        Update: {
          backfill_done?: boolean
          enabled?: boolean
          lock_until?: string | null
          mailbox?: string
        }
        Relationships: []
      }
      gmail_label_queue: {
        Row: {
          done: boolean
          last_error: string | null
          lead_id: string
          mailbox: string
          next_attempt_at: string
          requested_at: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          last_error?: string | null
          lead_id: string
          mailbox: string
          next_attempt_at?: string
          requested_at?: string
          thread_id: string
        }
        Update: {
          done?: boolean
          last_error?: string | null
          lead_id?: string
          mailbox?: string
          next_attempt_at?: string
          requested_at?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gmail_label_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gmail_label_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "gmail_label_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "gmail_label_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "gmail_label_queue_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      gmail_lead_labels: {
        Row: {
          label_id: string
          lead_id: string
          mailbox: string
          name: string
        }
        ComputedFields: never
        Insert: {
          label_id: string
          lead_id: string
          mailbox: string
          name: string
        }
        Update: {
          label_id?: string
          lead_id?: string
          mailbox?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "gmail_lead_labels_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gmail_lead_labels_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "gmail_lead_labels_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "gmail_lead_labels_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "gmail_lead_labels_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      gmail_stage_labels: {
        Row: {
          label_id: string
          mailbox: string
          name: string
          stage_key: string
        }
        ComputedFields: never
        Insert: {
          label_id: string
          mailbox: string
          name: string
          stage_key: string
        }
        Update: {
          label_id?: string
          mailbox?: string
          name?: string
          stage_key?: string
        }
        Relationships: []
      }
      guide_entries: {
        Row: {
          amount_cents: number
          category: string | null
          checked_at: string | null
          checked_by: string | null
          created_at: string
          description: string | null
          doc_number: string | null
          entry_date: string | null
          guide_id: string | null
          id: string
          kind: string
          nif: string | null
          operation_id: string | null
          ops_effect: Json | null
          photo_path: string | null
          service_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          category?: string | null
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          description?: string | null
          doc_number?: string | null
          entry_date?: string | null
          guide_id?: string | null
          id?: string
          kind: string
          nif?: string | null
          operation_id?: string | null
          ops_effect?: Json | null
          photo_path?: string | null
          service_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          category?: string | null
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          description?: string | null
          doc_number?: string | null
          entry_date?: string | null
          guide_id?: string | null
          id?: string
          kind?: string
          nif?: string | null
          operation_id?: string | null
          ops_effect?: Json | null
          photo_path?: string | null
          service_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_entries_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_entries_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "guide_services"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_service_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          field: string
          id: string
          new_value: string | null
          old_value: string | null
          service_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          field: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          service_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          field?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_service_history_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "guide_services"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_services: {
        Row: {
          arrived_at: string | null
          client_label: string | null
          created_at: string
          day_number: number
          departed_at: string | null
          duration: string
          expected_end: string | null
          fee_cents: number
          guide_id: string | null
          id: string
          is_test: boolean
          lead_id: string
          mbway_cents: number
          note: string | null
          ok_at: string | null
          ok_by: string | null
          pending_changes: NonNullable<Json>
          pickup_location: string | null
          pickup_time: string | null
          programme: NonNullable<Json>
          service_date: string | null
          status: string
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle: string | null
          vehicle_kind: string
          vehicle_pickup_place: string | null
          vehicle_pickup_time: string | null
          vehicle_return_place: string | null
          guide_service_view: Json | null
        }
        ComputedFields: "guide_service_view"
        Insert: {
          arrived_at?: string | null
          client_label?: string | null
          created_at?: string
          day_number: number
          departed_at?: string | null
          duration?: string
          expected_end?: string | null
          fee_cents?: number
          guide_id?: string | null
          id?: string
          is_test?: boolean
          lead_id: string
          mbway_cents?: number
          note?: string | null
          ok_at?: string | null
          ok_by?: string | null
          pending_changes?: NonNullable<Json>
          pickup_location?: string | null
          pickup_time?: string | null
          programme?: NonNullable<Json>
          service_date?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle?: string | null
          vehicle_kind?: string
          vehicle_pickup_place?: string | null
          vehicle_pickup_time?: string | null
          vehicle_return_place?: string | null
        }
        Update: {
          arrived_at?: string | null
          client_label?: string | null
          created_at?: string
          day_number?: number
          departed_at?: string | null
          duration?: string
          expected_end?: string | null
          fee_cents?: number
          guide_id?: string | null
          id?: string
          is_test?: boolean
          lead_id?: string
          mbway_cents?: number
          note?: string | null
          ok_at?: string | null
          ok_by?: string | null
          pending_changes?: NonNullable<Json>
          pickup_location?: string | null
          pickup_time?: string | null
          programme?: NonNullable<Json>
          service_date?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle?: string | null
          vehicle_kind?: string
          vehicle_pickup_place?: string | null
          vehicle_pickup_time?: string | null
          vehicle_return_place?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guide_services_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_services_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guide_services_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "guide_services_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "guide_services_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "guide_services_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      guide_vehicle_logs: {
        Row: {
          created_by: string | null
          damage: string | null
          exterior: string | null
          fuel: string | null
          id: string
          interior: string | null
          keys: string | null
          kind: string
          km: number
          logged_at: string
          photos: string[]
          service_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          damage?: string | null
          exterior?: string | null
          fuel?: string | null
          id?: string
          interior?: string | null
          keys?: string | null
          kind: string
          km: number
          logged_at?: string
          photos?: string[]
          service_id: string
          updated_at?: string
        }
        Update: {
          created_by?: string | null
          damage?: string | null
          exterior?: string | null
          fuel?: string | null
          id?: string
          interior?: string | null
          keys?: string | null
          kind?: string
          km?: number
          logged_at?: string
          photos?: string[]
          service_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_vehicle_logs_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "guide_services"
            referencedColumns: ["id"]
          },
        ]
      }
      guides: {
        Row: {
          active: boolean
          billing: string
          created_at: string
          created_by: string | null
          email: string
          id: string
          language: string
          name: string
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          billing?: string
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          language?: string
          name: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          active?: boolean
          billing?: string
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          language?: string
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      integration_settings: {
        Row: {
          api_key_ref: string | null
          config: Json | null
          created_at: string
          error_count: number | null
          id: string
          last_sync_at: string | null
          name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key_ref?: string | null
          config?: Json | null
          created_at?: string
          error_count?: number | null
          id?: string
          last_sync_at?: string | null
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          api_key_ref?: string | null
          config?: Json | null
          created_at?: string
          error_count?: number | null
          id?: string
          last_sync_at?: string | null
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      item_notes: {
        Row: {
          attachment_name: string | null
          attachment_url: string | null
          created_at: string
          created_by: string | null
          entity_id: string | null
          entity_key: string | null
          entity_type: string
          id: string
          note_text: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_url?: string | null
          created_at?: string
          created_by?: string | null
          entity_id?: string | null
          entity_key?: string | null
          entity_type: string
          id?: string
          note_text?: string | null
          updated_at?: string | null
        }
        Update: {
          attachment_name?: string | null
          attachment_url?: string | null
          created_at?: string
          created_by?: string | null
          entity_id?: string | null
          entity_key?: string | null
          entity_type?: string
          id?: string
          note_text?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      itineraries: {
        Row: {
          client_name: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          id: string
          lead_id: string
          status: string
          subtitle: string | null
          title: string
          travel_dates: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          lead_id: string
          status?: string
          subtitle?: string | null
          title?: string
          travel_dates?: string | null
          updated_at?: string
        }
        Update: {
          client_name?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          lead_id?: string
          status?: string
          subtitle?: string | null
          title?: string
          travel_dates?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      itinerary_days: {
        Row: {
          created_at: string
          day_number: number
          description: string | null
          highlights: string[] | null
          id: string
          images: Json | null
          inclusions: string[] | null
          itinerary_id: string
          latitude: number | null
          location_name: string | null
          longitude: number | null
          narrative: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_number: number
          description?: string | null
          highlights?: string[] | null
          id?: string
          images?: Json | null
          inclusions?: string[] | null
          itinerary_id: string
          latitude?: number | null
          location_name?: string | null
          longitude?: number | null
          narrative?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          description?: string | null
          highlights?: string[] | null
          id?: string
          images?: Json | null
          inclusions?: string[] | null
          itinerary_id?: string
          latitude?: number | null
          location_name?: string | null
          longitude?: number | null
          narrative?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_days_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
        ]
      }
      jarvis_state: {
        Row: {
          data: NonNullable<Json>
          key: string
          kind: string
          ref: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          key: string
          kind: string
          ref?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          kind?: string
          ref?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      lead_costing_data: {
        Row: {
          created_at: string
          day_number: number
          id: string
          items: Json | null
          lead_id: string
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_number: number
          id?: string
          items?: Json | null
          lead_id: string
          title?: string
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          day_number?: number
          id?: string
          items?: Json | null
          lead_id?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "lead_costing_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_costing_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_costing_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_costing_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_costing_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      lead_day_ops: {
        Row: {
          day_number: number
          dropoff_location: string | null
          dropoff_maps_url: string | null
          guide_name: string | null
          guide_payment_amount: number | null
          id: string
          lead_id: string
          notes_backoffice: string | null
          notes_guide: string | null
          pickup_location: string | null
          pickup_maps_url: string | null
          pickup_time: string | null
          updated_at: string
          updated_by: string | null
          vehicle: string | null
          vehicle_pickup: string | null
        }
        ComputedFields: never
        Insert: {
          day_number: number
          dropoff_location?: string | null
          dropoff_maps_url?: string | null
          guide_name?: string | null
          guide_payment_amount?: number | null
          id?: string
          lead_id: string
          notes_backoffice?: string | null
          notes_guide?: string | null
          pickup_location?: string | null
          pickup_maps_url?: string | null
          pickup_time?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle?: string | null
          vehicle_pickup?: string | null
        }
        Update: {
          day_number?: number
          dropoff_location?: string | null
          dropoff_maps_url?: string | null
          guide_name?: string | null
          guide_payment_amount?: number | null
          id?: string
          lead_id?: string
          notes_backoffice?: string | null
          notes_guide?: string | null
          pickup_location?: string | null
          pickup_maps_url?: string | null
          pickup_time?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle?: string | null
          vehicle_pickup?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_day_ops_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_day_ops_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_day_ops_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_day_ops_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_day_ops_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      lead_operations: {
        Row: {
          activity_title: string | null
          booking_status: string
          confirmation_number: string | null
          created_at: string
          day_number: number
          id: string
          invoice_file_name: string | null
          invoice_file_url: string | null
          invoice_status: string
          item_key: string
          lead_id: string
          net_value: number | null
          notes: string | null
          pax: number | null
          payment_status: string
          real_cost: number | null
          schedule_end_time: string | null
          schedule_time: string | null
          sort_order: number
          source: string
          supplier: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_title?: string | null
          booking_status?: string
          confirmation_number?: string | null
          created_at?: string
          day_number?: number
          id?: string
          invoice_file_name?: string | null
          invoice_file_url?: string | null
          invoice_status?: string
          item_key: string
          lead_id: string
          net_value?: number | null
          notes?: string | null
          pax?: number | null
          payment_status?: string
          real_cost?: number | null
          schedule_end_time?: string | null
          schedule_time?: string | null
          sort_order?: number
          source?: string
          supplier?: string | null
          updated_at?: string
        }
        Update: {
          activity_title?: string | null
          booking_status?: string
          confirmation_number?: string | null
          created_at?: string
          day_number?: number
          id?: string
          invoice_file_name?: string | null
          invoice_file_url?: string | null
          invoice_status?: string
          item_key?: string
          lead_id?: string
          net_value?: number | null
          notes?: string | null
          pax?: number | null
          payment_status?: string
          real_cost?: number | null
          schedule_end_time?: string | null
          schedule_time?: string | null
          sort_order?: number
          source?: string
          supplier?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_operations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_operations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_operations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_operations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_operations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      lead_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          id: string
          kind: string
          lead_id: string
          method: string
          method_other: string | null
          notes: string | null
          paid_at: string
          reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          kind?: string
          lead_id: string
          method: string
          method_other?: string | null
          notes?: string | null
          paid_at?: string
          reference?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          kind?: string
          lead_id?: string
          method?: string
          method_other?: string | null
          notes?: string | null
          paid_at?: string
          reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_payments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_payments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_payments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_payments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_payments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      lead_planner_data: {
        Row: {
          activities: Json | null
          created_at: string
          day_number: number
          description: string | null
          id: string
          images: Json | null
          lead_id: string
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          activities?: Json | null
          created_at?: string
          day_number: number
          description?: string | null
          id?: string
          images?: Json | null
          lead_id: string
          title?: string
          updated_at?: string
          version?: number
        }
        Update: {
          activities?: Json | null
          created_at?: string
          day_number?: number
          description?: string | null
          id?: string
          images?: Json | null
          lead_id?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "lead_planner_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_planner_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_planner_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_planner_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_planner_data_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      lead_regions: {
        Row: {
          created_at: string
          lead_id: string
          region_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          lead_id: string
          region_id: string
        }
        Update: {
          created_at?: string
          lead_id?: string
          region_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_regions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_regions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_regions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_regions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_regions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_regions_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_stage_history: {
        Row: {
          created_at: string
          entered_at: string
          id: string
          lead_id: string
          source: string
          stage_code: string | null
          stage_label: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entered_at?: string
          id?: string
          lead_id: string
          source?: string
          stage_code?: string | null
          stage_label?: string | null
        }
        Update: {
          created_at?: string
          entered_at?: string
          id?: string
          lead_id?: string
          source?: string
          stage_code?: string | null
          stage_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_stage_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_stage_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_stage_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_stage_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_stage_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      lead_versions: {
        Row: {
          created_at: string
          created_by: string | null
          exact_itinerary_pdf_path: string | null
          general_data: NonNullable<Json>
          id: string
          is_ai_proposal: boolean
          lead_id: string
          name: string
          promoted_at: string | null
          promoted_by: string | null
          proposed_at: string | null
          proposed_by_key_id: string | null
          proposed_by_label: string | null
          pvp_override: number | null
          route_day_maps: NonNullable<Json>
          route_map_path: string | null
          route_map_url: string | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          exact_itinerary_pdf_path?: string | null
          general_data?: NonNullable<Json>
          id?: string
          is_ai_proposal?: boolean
          lead_id: string
          name?: string
          promoted_at?: string | null
          promoted_by?: string | null
          proposed_at?: string | null
          proposed_by_key_id?: string | null
          proposed_by_label?: string | null
          pvp_override?: number | null
          route_day_maps?: NonNullable<Json>
          route_map_path?: string | null
          route_map_url?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          exact_itinerary_pdf_path?: string | null
          general_data?: NonNullable<Json>
          id?: string
          is_ai_proposal?: boolean
          lead_id?: string
          name?: string
          promoted_at?: string | null
          promoted_by?: string | null
          proposed_at?: string | null
          proposed_by_key_id?: string | null
          proposed_by_label?: string | null
          pvp_override?: number | null
          route_day_maps?: NonNullable<Json>
          route_map_path?: string | null
          route_map_url?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "lead_versions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_versions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_versions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_versions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_versions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      leads: {
        Row: {
          active_version: number | null
          assigned_agents: string[]
          bokun_confirmation_code: string | null
          bokun_hash: string | null
          booking_origin: string | null
          budget_level: string | null
          budget_tier: string | null
          client_name: string
          client_type: string
          close_date: string | null
          comfort_level: string | null
          comfort_tier: string | null
          created_at: string
          created_by: string | null
          created_via: string | null
          dates_type: string | null
          destination: string | null
          email: string | null
          estimated_value: number | null
          exact_itinerary_pdf_path: string | null
          external_booking_ref: string | null
          id: string
          language: string | null
          lead_code: string
          magic_question: string | null
          nethunt_record_id: string | null
          nethunt_stage: string | null
          nethunt_synced_at: string | null
          nethunt_updated_at: string | null
          notes: string | null
          number_of_days: number | null
          owner_id: string | null
          partner_id: string | null
          pax: number | null
          pax_children: number | null
          pax_infants: number | null
          phone: string | null
          product_type_id: string | null
          pvp_override: number | null
          route_day_maps: NonNullable<Json>
          route_map_path: string | null
          route_map_url: string | null
          sales_owner: string | null
          service_language: string | null
          source: string
          stage_changed_at: string | null
          status: string
          tags: string[]
          travel_dates: string | null
          travel_end_date: string | null
          travel_style: Json | null
          trip_briefing: Json | null
          trip_finish: string | null
          trip_start: string | null
          updated_at: string
          yt_id: string | null
        }
        ComputedFields: never
        Insert: {
          active_version?: number | null
          assigned_agents?: string[]
          bokun_confirmation_code?: string | null
          bokun_hash?: string | null
          booking_origin?: string | null
          budget_level?: string | null
          budget_tier?: string | null
          client_name?: string
          client_type?: string
          close_date?: string | null
          comfort_level?: string | null
          comfort_tier?: string | null
          created_at?: string
          created_by?: string | null
          created_via?: string | null
          dates_type?: string | null
          destination?: string | null
          email?: string | null
          estimated_value?: number | null
          exact_itinerary_pdf_path?: string | null
          external_booking_ref?: string | null
          id?: string
          language?: string | null
          lead_code: string
          magic_question?: string | null
          nethunt_record_id?: string | null
          nethunt_stage?: string | null
          nethunt_synced_at?: string | null
          nethunt_updated_at?: string | null
          notes?: string | null
          number_of_days?: number | null
          owner_id?: string | null
          partner_id?: string | null
          pax?: number | null
          pax_children?: number | null
          pax_infants?: number | null
          phone?: string | null
          product_type_id?: string | null
          pvp_override?: number | null
          route_day_maps?: NonNullable<Json>
          route_map_path?: string | null
          route_map_url?: string | null
          sales_owner?: string | null
          service_language?: string | null
          source?: string
          stage_changed_at?: string | null
          status?: string
          tags?: string[]
          travel_dates?: string | null
          travel_end_date?: string | null
          travel_style?: Json | null
          trip_briefing?: Json | null
          trip_finish?: string | null
          trip_start?: string | null
          updated_at?: string
          yt_id?: string | null
        }
        Update: {
          active_version?: number | null
          assigned_agents?: string[]
          bokun_confirmation_code?: string | null
          bokun_hash?: string | null
          booking_origin?: string | null
          budget_level?: string | null
          budget_tier?: string | null
          client_name?: string
          client_type?: string
          close_date?: string | null
          comfort_level?: string | null
          comfort_tier?: string | null
          created_at?: string
          created_by?: string | null
          created_via?: string | null
          dates_type?: string | null
          destination?: string | null
          email?: string | null
          estimated_value?: number | null
          exact_itinerary_pdf_path?: string | null
          external_booking_ref?: string | null
          id?: string
          language?: string | null
          lead_code?: string
          magic_question?: string | null
          nethunt_record_id?: string | null
          nethunt_stage?: string | null
          nethunt_synced_at?: string | null
          nethunt_updated_at?: string | null
          notes?: string | null
          number_of_days?: number | null
          owner_id?: string | null
          partner_id?: string | null
          pax?: number | null
          pax_children?: number | null
          pax_infants?: number | null
          phone?: string | null
          product_type_id?: string | null
          pvp_override?: number | null
          route_day_maps?: NonNullable<Json>
          route_map_path?: string | null
          route_map_url?: string | null
          sales_owner?: string | null
          service_language?: string | null
          source?: string
          stage_changed_at?: string | null
          status?: string
          tags?: string[]
          travel_dates?: string | null
          travel_end_date?: string | null
          travel_style?: Json | null
          trip_briefing?: Json | null
          trip_finish?: string | null
          trip_start?: string | null
          updated_at?: string
          yt_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_product_type_id_fkey"
            columns: ["product_type_id"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["id"]
          },
        ]
      }
      magpie_products: {
        Row: {
          accessibility: NonNullable<Json>
          account_id: string | null
          account_name: string | null
          additional_info: string | null
          addresses: NonNullable<Json>
          availability_status: string
          before_arrival: NonNullable<Json>
          before_booking: NonNullable<Json>
          booking_cutoff: string | null
          cancellation_cutoff: string | null
          cancellation_notes: string | null
          cancellation_policy: string | null
          category: string | null
          commentaries: NonNullable<Json>
          confirmation_required: boolean | null
          currency: string | null
          description: string | null
          duration_from: number | null
          duration_text: string | null
          duration_to: number | null
          duration_type: string | null
          duration_unit: string | null
          end_date: string | null
          excluded: NonNullable<Json>
          guide_type: string | null
          health_items: NonNullable<Json>
          highlights: NonNullable<Json>
          id: string
          images: NonNullable<Json>
          imported_at: string
          included: NonNullable<Json>
          internal_id: string | null
          language: string | null
          last_synced_at: string | null
          location: string | null
          long_description: string | null
          magpie_id: string
          max_group_size: number | null
          max_pax: number | null
          min_pax: number | null
          multiday: boolean | null
          name: string
          opening_hours: NonNullable<Json>
          private: boolean | null
          raw_payload: NonNullable<Json>
          redemption_type: string | null
          restrictions: NonNullable<Json>
          retail_rate_adult: number | null
          retail_rate_child: number | null
          retail_rate_infant: number | null
          retail_rate_senior: number | null
          retail_rate_youth: number | null
          start_date: string | null
          summary: string | null
          sync_error: string | null
          sync_status: string
          terms_and_conditions: string | null
          timezone: string | null
          trip_difficulty: string | null
          valid_for: string | null
          version_id: string | null
          voucher_info: string | null
        }
        ComputedFields: never
        Insert: {
          accessibility?: NonNullable<Json>
          account_id?: string | null
          account_name?: string | null
          additional_info?: string | null
          addresses?: NonNullable<Json>
          availability_status?: string
          before_arrival?: NonNullable<Json>
          before_booking?: NonNullable<Json>
          booking_cutoff?: string | null
          cancellation_cutoff?: string | null
          cancellation_notes?: string | null
          cancellation_policy?: string | null
          category?: string | null
          commentaries?: NonNullable<Json>
          confirmation_required?: boolean | null
          currency?: string | null
          description?: string | null
          duration_from?: number | null
          duration_text?: string | null
          duration_to?: number | null
          duration_type?: string | null
          duration_unit?: string | null
          end_date?: string | null
          excluded?: NonNullable<Json>
          guide_type?: string | null
          health_items?: NonNullable<Json>
          highlights?: NonNullable<Json>
          id?: string
          images?: NonNullable<Json>
          imported_at?: string
          included?: NonNullable<Json>
          internal_id?: string | null
          language?: string | null
          last_synced_at?: string | null
          location?: string | null
          long_description?: string | null
          magpie_id: string
          max_group_size?: number | null
          max_pax?: number | null
          min_pax?: number | null
          multiday?: boolean | null
          name: string
          opening_hours?: NonNullable<Json>
          private?: boolean | null
          raw_payload: NonNullable<Json>
          redemption_type?: string | null
          restrictions?: NonNullable<Json>
          retail_rate_adult?: number | null
          retail_rate_child?: number | null
          retail_rate_infant?: number | null
          retail_rate_senior?: number | null
          retail_rate_youth?: number | null
          start_date?: string | null
          summary?: string | null
          sync_error?: string | null
          sync_status?: string
          terms_and_conditions?: string | null
          timezone?: string | null
          trip_difficulty?: string | null
          valid_for?: string | null
          version_id?: string | null
          voucher_info?: string | null
        }
        Update: {
          accessibility?: NonNullable<Json>
          account_id?: string | null
          account_name?: string | null
          additional_info?: string | null
          addresses?: NonNullable<Json>
          availability_status?: string
          before_arrival?: NonNullable<Json>
          before_booking?: NonNullable<Json>
          booking_cutoff?: string | null
          cancellation_cutoff?: string | null
          cancellation_notes?: string | null
          cancellation_policy?: string | null
          category?: string | null
          commentaries?: NonNullable<Json>
          confirmation_required?: boolean | null
          currency?: string | null
          description?: string | null
          duration_from?: number | null
          duration_text?: string | null
          duration_to?: number | null
          duration_type?: string | null
          duration_unit?: string | null
          end_date?: string | null
          excluded?: NonNullable<Json>
          guide_type?: string | null
          health_items?: NonNullable<Json>
          highlights?: NonNullable<Json>
          id?: string
          images?: NonNullable<Json>
          imported_at?: string
          included?: NonNullable<Json>
          internal_id?: string | null
          language?: string | null
          last_synced_at?: string | null
          location?: string | null
          long_description?: string | null
          magpie_id?: string
          max_group_size?: number | null
          max_pax?: number | null
          min_pax?: number | null
          multiday?: boolean | null
          name?: string
          opening_hours?: NonNullable<Json>
          private?: boolean | null
          raw_payload?: NonNullable<Json>
          redemption_type?: string | null
          restrictions?: NonNullable<Json>
          retail_rate_adult?: number | null
          retail_rate_child?: number | null
          retail_rate_infant?: number | null
          retail_rate_senior?: number | null
          retail_rate_youth?: number | null
          start_date?: string | null
          summary?: string | null
          sync_error?: string | null
          sync_status?: string
          terms_and_conditions?: string | null
          timezone?: string | null
          trip_difficulty?: string | null
          valid_for?: string | null
          version_id?: string | null
          voucher_info?: string | null
        }
        Relationships: []
      }
      magpie_sync_log: {
        Row: {
          details: NonNullable<Json>
          error_message: string | null
          finished_at: string | null
          http_status: number | null
          id: string
          products_failed: number
          products_requested: number
          products_succeeded: number
          run_type: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          error_message?: string | null
          finished_at?: string | null
          http_status?: number | null
          id?: string
          products_failed?: number
          products_requested?: number
          products_succeeded?: number
          run_type: string
          started_at?: string
        }
        Update: {
          details?: NonNullable<Json>
          error_message?: string | null
          finished_at?: string | null
          http_status?: number | null
          id?: string
          products_failed?: number
          products_requested?: number
          products_succeeded?: number
          run_type?: string
          started_at?: string
        }
        Relationships: []
      }
      mailbox_sync_state: {
        Row: {
          backfill_days: number | null
          backfill_done_at: string | null
          backfill_history_id: string | null
          backfill_page_token: string | null
          last_error: string | null
          last_history_id: string | null
          last_run_at: string | null
          mailbox: string
          secret_name: string | null
        }
        ComputedFields: never
        Insert: {
          backfill_days?: number | null
          backfill_done_at?: string | null
          backfill_history_id?: string | null
          backfill_page_token?: string | null
          last_error?: string | null
          last_history_id?: string | null
          last_run_at?: string | null
          mailbox: string
          secret_name?: string | null
        }
        Update: {
          backfill_days?: number | null
          backfill_done_at?: string | null
          backfill_history_id?: string | null
          backfill_page_token?: string | null
          last_error?: string | null
          last_history_id?: string | null
          last_run_at?: string | null
          mailbox?: string
          secret_name?: string | null
        }
        Relationships: []
      }
      map_locations: {
        Row: {
          city: string | null
          district: string | null
          formatted_address: string | null
          geocoded_at: string
          latitude: number | null
          longitude: number | null
          provider: string
          query: string
          source: Database["public"]["Enums"]["map_source"]
          source_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          district?: string | null
          formatted_address?: string | null
          geocoded_at?: string
          latitude?: number | null
          longitude?: number | null
          provider?: string
          query: string
          source: Database["public"]["Enums"]["map_source"]
          source_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          district?: string | null
          formatted_address?: string | null
          geocoded_at?: string
          latitude?: number | null
          longitude?: number | null
          provider?: string
          query?: string
          source?: Database["public"]["Enums"]["map_source"]
          source_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      nethunt_archive_items: {
        Row: {
          binary_bytes: number | null
          binary_sha256: string | null
          captured_at: string
          folder_id: string
          id: string
          kind: string
          lead_id: string | null
          media_checked_at: string | null
          media_error: string | null
          media_status: string
          payload: NonNullable<Json>
          payload_sha256: string
          record_id: string | null
          run_id: string
          source_id: string
          source_time: string | null
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          binary_bytes?: number | null
          binary_sha256?: string | null
          captured_at?: string
          folder_id: string
          id?: string
          kind: string
          lead_id?: string | null
          media_checked_at?: string | null
          media_error?: string | null
          media_status?: string
          payload: NonNullable<Json>
          payload_sha256: string
          record_id?: string | null
          run_id: string
          source_id: string
          source_time?: string | null
          storage_path?: string | null
        }
        Update: {
          binary_bytes?: number | null
          binary_sha256?: string | null
          captured_at?: string
          folder_id?: string
          id?: string
          kind?: string
          lead_id?: string | null
          media_checked_at?: string | null
          media_error?: string | null
          media_status?: string
          payload?: NonNullable<Json>
          payload_sha256?: string
          record_id?: string | null
          run_id?: string
          source_id?: string
          source_time?: string | null
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nethunt_archive_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nethunt_archive_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_archive_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_archive_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_archive_items_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_archive_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "nethunt_archive_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      nethunt_archive_runs: {
        Row: {
          created_by: string
          finished_at: string | null
          id: string
          scope: NonNullable<Json>
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_by: string
          finished_at?: string | null
          id?: string
          scope?: NonNullable<Json>
          started_at?: string
          status?: string
        }
        Update: {
          created_by?: string
          finished_at?: string | null
          id?: string
          scope?: NonNullable<Json>
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      nethunt_archive_sources: {
        Row: {
          archived_count: number | null
          checked_at: string | null
          detail: NonNullable<Json>
          digest: string | null
          folder_id: string
          folder_name: string
          id: string
          kind: string
          run_id: string
          source_count: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          archived_count?: number | null
          checked_at?: string | null
          detail?: NonNullable<Json>
          digest?: string | null
          folder_id: string
          folder_name: string
          id?: string
          kind: string
          run_id: string
          source_count?: number | null
          status?: string
        }
        Update: {
          archived_count?: number | null
          checked_at?: string | null
          detail?: NonNullable<Json>
          digest?: string | null
          folder_id?: string
          folder_name?: string
          id?: string
          kind?: string
          run_id?: string
          source_count?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "nethunt_archive_sources_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "nethunt_archive_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      nethunt_conflicts: {
        Row: {
          created_at: string
          entity: string
          entity_id: string
          field: string
          id: string
          nethunt_value: Json | null
          tcc_value: Json | null
          winner: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity: string
          entity_id: string
          field: string
          id?: string
          nethunt_value?: Json | null
          tcc_value?: Json | null
          winner: string
        }
        Update: {
          created_at?: string
          entity?: string
          entity_id?: string
          field?: string
          id?: string
          nethunt_value?: Json | null
          tcc_value?: Json | null
          winner?: string
        }
        Relationships: []
      }
      nethunt_field_state: {
        Row: {
          entity: string
          entity_id: string
          field: string
          synced_at: string
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          entity: string
          entity_id: string
          field: string
          synced_at?: string
          value?: Json | null
        }
        Update: {
          entity?: string
          entity_id?: string
          field?: string
          synced_at?: string
          value?: Json | null
        }
        Relationships: []
      }
      nethunt_stage_codes: {
        Row: {
          code: string
          created_at: string
          description: string | null
          is_terminal: boolean
          next_code: string | null
          sort_order: number
          stage_group: string
          stage_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          is_terminal?: boolean
          next_code?: string | null
          sort_order: number
          stage_group: string
          stage_label: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          is_terminal?: boolean
          next_code?: string | null
          sort_order?: number
          stage_group?: string
          stage_label?: string
          updated_at?: string
        }
        Relationships: []
      }
      nethunt_sync_log: {
        Row: {
          action: string | null
          created_at: string
          detail: Json | null
          direction: string
          entity: string
          entity_id: string | null
          id: string
          nethunt_record_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          detail?: Json | null
          direction: string
          entity: string
          entity_id?: string | null
          id?: string
          nethunt_record_id?: string | null
          status?: string
        }
        Update: {
          action?: string | null
          created_at?: string
          detail?: Json | null
          direction?: string
          entity?: string
          entity_id?: string | null
          id?: string
          nethunt_record_id?: string | null
          status?: string
        }
        Relationships: []
      }
      nethunt_sync_state: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      nethunt_timeline: {
        Row: {
          body_html: string | null
          creator_email: string | null
          creator_name: string | null
          event_id: string
          event_time: string
          event_type: string
          id: string
          lead_id: string | null
          nethunt_record_id: string
          payload: Json | null
          pinned: boolean | null
          snippet: string | null
          subject: string | null
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          body_html?: string | null
          creator_email?: string | null
          creator_name?: string | null
          event_id: string
          event_time: string
          event_type: string
          id?: string
          lead_id?: string | null
          nethunt_record_id: string
          payload?: Json | null
          pinned?: boolean | null
          snippet?: string | null
          subject?: string | null
          synced_at?: string
        }
        Update: {
          body_html?: string | null
          creator_email?: string | null
          creator_name?: string | null
          event_id?: string
          event_time?: string
          event_type?: string
          id?: string
          lead_id?: string | null
          nethunt_record_id?: string
          payload?: Json | null
          pinned?: boolean | null
          snippet?: string | null
          subject?: string | null
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nethunt_timeline_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nethunt_timeline_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_timeline_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_timeline_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "nethunt_timeline_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      ops_actions: {
        Row: {
          booking_id: string
          created_at: string
          deadline_iso: string | null
          deadline_label: string
          draft_body: string
          draft_subject: string
          id: string
          links: NonNullable<Json>
          primary_label: string
          priority_score: number
          recipient: string
          secondary_label: string
          severity: string
          stage: string
          state: string
          subtitle: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          deadline_iso?: string | null
          deadline_label?: string
          draft_body?: string
          draft_subject?: string
          id: string
          links?: NonNullable<Json>
          primary_label?: string
          priority_score?: number
          recipient?: string
          secondary_label?: string
          severity?: string
          stage?: string
          state?: string
          subtitle?: string
          title: string
          updated_at?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          deadline_iso?: string | null
          deadline_label?: string
          draft_body?: string
          draft_subject?: string
          id?: string
          links?: NonNullable<Json>
          primary_label?: string
          priority_score?: number
          recipient?: string
          secondary_label?: string
          severity?: string
          stage?: string
          state?: string
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ops_actions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "ops_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      ops_bookings: {
        Row: {
          client_name: string
          created_at: string
          days_in_stage: number
          departure_date: string | null
          id: string
          language: string
          last_contact_days: number
          links: NonNullable<Json>
          missing: NonNullable<Json>
          pax: number
          product: string
          stage: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_name: string
          created_at?: string
          days_in_stage?: number
          departure_date?: string | null
          id: string
          language?: string
          last_contact_days?: number
          links?: NonNullable<Json>
          missing?: NonNullable<Json>
          pax?: number
          product?: string
          stage?: string
          updated_at?: string
        }
        Update: {
          client_name?: string
          created_at?: string
          days_in_stage?: number
          departure_date?: string | null
          id?: string
          language?: string
          last_contact_days?: number
          links?: NonNullable<Json>
          missing?: NonNullable<Json>
          pax?: number
          product?: string
          stage?: string
          updated_at?: string
        }
        Relationships: []
      }
      partner_files: {
        Row: {
          created_at: string
          file_name: string
          file_type: string | null
          file_url: string | null
          id: string
          partner_id: string
          size_bytes: number | null
          storage_path: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_type?: string | null
          file_url?: string | null
          id?: string
          partner_id: string
          size_bytes?: number | null
          storage_path?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_type?: string | null
          file_url?: string | null
          id?: string
          partner_id?: string
          size_bytes?: number | null
          storage_path?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_files_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_links: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          partner_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          partner_id: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          partner_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_links_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_services: {
        Row: {
          booking_conditions: string | null
          cancellation_policy: string | null
          category: string
          commission_percent: number | null
          created_at: string
          created_by: string | null
          currency: string | null
          description: string | null
          duration: string | null
          id: string
          name: string
          notes: string | null
          partner_id: string
          payment_conditions: string | null
          price: number | null
          price_child: number | null
          price_unit: string | null
          refund_policy: string | null
          status: string
          updated_at: string
          validity_end: string | null
          validity_start: string | null
        }
        ComputedFields: never
        Insert: {
          booking_conditions?: string | null
          cancellation_policy?: string | null
          category?: string
          commission_percent?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          name: string
          notes?: string | null
          partner_id: string
          payment_conditions?: string | null
          price?: number | null
          price_child?: number | null
          price_unit?: string | null
          refund_policy?: string | null
          status?: string
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Update: {
          booking_conditions?: string | null
          cancellation_policy?: string | null
          category?: string
          commission_percent?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          name?: string
          notes?: string | null
          partner_id?: string
          payment_conditions?: string | null
          price?: number | null
          price_child?: number | null
          price_unit?: string | null
          refund_policy?: string | null
          status?: string
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_services_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          cancellation_policy: string | null
          category: string
          commission_percent: number | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          contract_type: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          id: string
          name: string
          notes: string | null
          payment_terms: string | null
          status: string
          territory: string | null
          updated_at: string
          validity_end: string | null
          validity_start: string | null
        }
        ComputedFields: never
        Insert: {
          cancellation_policy?: string | null
          category?: string
          commission_percent?: number | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_type?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          id?: string
          name: string
          notes?: string | null
          payment_terms?: string | null
          status?: string
          territory?: string | null
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Update: {
          cancellation_policy?: string | null
          category?: string
          commission_percent?: number | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_type?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          id?: string
          name?: string
          notes?: string | null
          payment_terms?: string | null
          status?: string
          territory?: string | null
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Relationships: []
      }
      payment_links: {
        Row: {
          allow_auto_payment: boolean
          allow_partial_payment: boolean
          amount_cents: number
          created_at: string
          created_by: string | null
          currency: string
          days_before_departure: number
          deposit_cents: number | null
          end_date: string | null
          expires_at: string | null
          id: string
          idempotency_key: string
          installments: NonNullable<Json>
          is_active: boolean
          last_error: string | null
          lead_id: string
          participant_fees: string
          payment_fees_paid_by: string
          proposal_id: string | null
          start_date: string | null
          status: string
          title: string
          trip_ref: string | null
          updated_at: string
          url: string | null
          wetravel_fee_paid_by: string
          wetravel_uuid: string | null
        }
        ComputedFields: never
        Insert: {
          allow_auto_payment?: boolean
          allow_partial_payment?: boolean
          amount_cents: number
          created_at?: string
          created_by?: string | null
          currency?: string
          days_before_departure?: number
          deposit_cents?: number | null
          end_date?: string | null
          expires_at?: string | null
          id?: string
          idempotency_key: string
          installments?: NonNullable<Json>
          is_active?: boolean
          last_error?: string | null
          lead_id: string
          participant_fees?: string
          payment_fees_paid_by?: string
          proposal_id?: string | null
          start_date?: string | null
          status?: string
          title: string
          trip_ref?: string | null
          updated_at?: string
          url?: string | null
          wetravel_fee_paid_by?: string
          wetravel_uuid?: string | null
        }
        Update: {
          allow_auto_payment?: boolean
          allow_partial_payment?: boolean
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          days_before_departure?: number
          deposit_cents?: number | null
          end_date?: string | null
          expires_at?: string | null
          id?: string
          idempotency_key?: string
          installments?: NonNullable<Json>
          is_active?: boolean
          last_error?: string | null
          lead_id?: string
          participant_fees?: string
          payment_fees_paid_by?: string
          proposal_id?: string | null
          start_date?: string | null
          status?: string
          title?: string
          trip_ref?: string | null
          updated_at?: string
          url?: string | null
          wetravel_fee_paid_by?: string
          wetravel_uuid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payment_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payment_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payment_links_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payment_links_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      payments_ledger: {
        Row: {
          amount_gross: number
          bank_date: string | null
          bank_line_ref: string | null
          channel: Database["public"]["Enums"]["payment_channel"]
          channel_evidence_url: string | null
          created_at: string
          created_by: string | null
          currency: string
          exception_reason: string | null
          fa_number: string | null
          id: string
          invoiced_at: string | null
          lead_id: string | null
          notes: string | null
          optitravel_file: string | null
          paid_channel_at: string | null
          payer_name: string | null
          payment_type: Database["public"]["Enums"]["payment_kind"]
          payout_ref: string | null
          proforma_ref: string | null
          rc_number: string | null
          receipt_at: string | null
          reconciled_at: string | null
          requested_at: string | null
          status: Database["public"]["Enums"]["payment_ledger_status"]
          updated_at: string
          yt_ref: string | null
        }
        ComputedFields: never
        Insert: {
          amount_gross?: number
          bank_date?: string | null
          bank_line_ref?: string | null
          channel?: Database["public"]["Enums"]["payment_channel"]
          channel_evidence_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          exception_reason?: string | null
          fa_number?: string | null
          id?: string
          invoiced_at?: string | null
          lead_id?: string | null
          notes?: string | null
          optitravel_file?: string | null
          paid_channel_at?: string | null
          payer_name?: string | null
          payment_type?: Database["public"]["Enums"]["payment_kind"]
          payout_ref?: string | null
          proforma_ref?: string | null
          rc_number?: string | null
          receipt_at?: string | null
          reconciled_at?: string | null
          requested_at?: string | null
          status?: Database["public"]["Enums"]["payment_ledger_status"]
          updated_at?: string
          yt_ref?: string | null
        }
        Update: {
          amount_gross?: number
          bank_date?: string | null
          bank_line_ref?: string | null
          channel?: Database["public"]["Enums"]["payment_channel"]
          channel_evidence_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          exception_reason?: string | null
          fa_number?: string | null
          id?: string
          invoiced_at?: string | null
          lead_id?: string | null
          notes?: string | null
          optitravel_file?: string | null
          paid_channel_at?: string | null
          payer_name?: string | null
          payment_type?: Database["public"]["Enums"]["payment_kind"]
          payout_ref?: string | null
          proforma_ref?: string | null
          rc_number?: string | null
          receipt_at?: string | null
          reconciled_at?: string | null
          requested_at?: string | null
          status?: Database["public"]["Enums"]["payment_ledger_status"]
          updated_at?: string
          yt_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_ledger_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_ledger_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payments_ledger_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payments_ledger_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "payments_ledger_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      permissions: {
        Row: {
          created_at: string
          granted: boolean
          id: string
          permission: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted?: boolean
          id?: string
          permission: string
          role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          granted?: boolean
          id?: string
          permission?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      platform_feedback: {
        Row: {
          app_version: string | null
          assignee_id: string | null
          browser: string | null
          created_at: string
          description: string
          duplicate_of: string | null
          effort: string | null
          id: string
          lead_ref: string | null
          locale: string | null
          module: string
          os: string | null
          page_route: string
          page_title: string | null
          page_url: string
          priority: Database["public"]["Enums"]["feedback_priority"] | null
          ref: string | null
          reported_by: string | null
          reporter_email: string | null
          reporter_name: string | null
          reporter_roles: string[] | null
          resolution_note: string | null
          resolved_at: string | null
          screen: string | null
          severity: Database["public"]["Enums"]["feedback_severity"] | null
          status: Database["public"]["Enums"]["feedback_status"]
          tags: string[]
          target_release: string | null
          timezone: string | null
          title: string
          triaged_at: string | null
          type: Database["public"]["Enums"]["feedback_type"]
          updated_at: string
          user_agent: string | null
          video_url: string | null
          viewport: string | null
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          assignee_id?: string | null
          browser?: string | null
          created_at?: string
          description: string
          duplicate_of?: string | null
          effort?: string | null
          id?: string
          lead_ref?: string | null
          locale?: string | null
          module: string
          os?: string | null
          page_route: string
          page_title?: string | null
          page_url: string
          priority?: Database["public"]["Enums"]["feedback_priority"] | null
          ref?: string | null
          reported_by?: string | null
          reporter_email?: string | null
          reporter_name?: string | null
          reporter_roles?: string[] | null
          resolution_note?: string | null
          resolved_at?: string | null
          screen?: string | null
          severity?: Database["public"]["Enums"]["feedback_severity"] | null
          status?: Database["public"]["Enums"]["feedback_status"]
          tags?: string[]
          target_release?: string | null
          timezone?: string | null
          title: string
          triaged_at?: string | null
          type: Database["public"]["Enums"]["feedback_type"]
          updated_at?: string
          user_agent?: string | null
          video_url?: string | null
          viewport?: string | null
        }
        Update: {
          app_version?: string | null
          assignee_id?: string | null
          browser?: string | null
          created_at?: string
          description?: string
          duplicate_of?: string | null
          effort?: string | null
          id?: string
          lead_ref?: string | null
          locale?: string | null
          module?: string
          os?: string | null
          page_route?: string
          page_title?: string | null
          page_url?: string
          priority?: Database["public"]["Enums"]["feedback_priority"] | null
          ref?: string | null
          reported_by?: string | null
          reporter_email?: string | null
          reporter_name?: string | null
          reporter_roles?: string[] | null
          resolution_note?: string | null
          resolved_at?: string | null
          screen?: string | null
          severity?: Database["public"]["Enums"]["feedback_severity"] | null
          status?: Database["public"]["Enums"]["feedback_status"]
          tags?: string[]
          target_release?: string | null
          timezone?: string | null
          title?: string
          triaged_at?: string | null
          type?: Database["public"]["Enums"]["feedback_type"]
          updated_at?: string
          user_agent?: string | null
          video_url?: string | null
          viewport?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_feedback_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "platform_feedback"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_feedback_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "platform_feedback_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_feedback_attachments: {
        Row: {
          created_at: string
          feedback_id: string
          file_name: string
          height: number | null
          id: string
          mime_type: string
          size_bytes: number
          storage_path: string
          uploaded_by: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback_id: string
          file_name: string
          height?: number | null
          id?: string
          mime_type: string
          size_bytes: number
          storage_path: string
          uploaded_by?: string | null
          width?: number | null
        }
        Update: {
          created_at?: string
          feedback_id?: string
          file_name?: string
          height?: number | null
          id?: string
          mime_type?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_feedback_attachments_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_feedback_attachments_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_feedback_comments: {
        Row: {
          author_id: string | null
          author_name: string | null
          body: string
          created_at: string
          feedback_id: string
          id: string
          is_internal: boolean
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_name?: string | null
          body: string
          created_at?: string
          feedback_id: string
          id?: string
          is_internal?: boolean
        }
        Update: {
          author_id?: string | null
          author_name?: string | null
          body?: string
          created_at?: string
          feedback_id?: string
          id?: string
          is_internal?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "platform_feedback_comments_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_feedback_comments_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_feedback_events: {
        Row: {
          actor_id: string | null
          actor_name: string | null
          created_at: string
          event_type: string
          feedback_id: string
          from_value: string | null
          id: string
          to_value: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          event_type: string
          feedback_id: string
          from_value?: string | null
          id?: string
          to_value?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_name?: string | null
          created_at?: string
          event_type?: string
          feedback_id?: string
          from_value?: string | null
          id?: string
          to_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_feedback_events_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_feedback_events_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_feedback_votes: {
        Row: {
          created_at: string
          feedback_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          feedback_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_feedback_votes_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_feedback_votes_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "platform_feedback_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_patterns: {
        Row: {
          active: boolean | null
          created_at: string | null
          id: string
          item: string
          price: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          item: string
          price: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          item?: string
          price?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      product_local: {
        Row: {
          commercial_notes: string | null
          created_at: string
          custom_summary: string | null
          custom_title: string | null
          default_execution_id: string | null
          execution_versions: NonNullable<Json>
          id: string
          internal_tags: string[]
          is_visible: boolean
          magpie_id: string
          sort_weight: number
          updated_at: string
          workflow_status: string
        }
        ComputedFields: never
        Insert: {
          commercial_notes?: string | null
          created_at?: string
          custom_summary?: string | null
          custom_title?: string | null
          default_execution_id?: string | null
          execution_versions?: NonNullable<Json>
          id?: string
          internal_tags?: string[]
          is_visible?: boolean
          magpie_id: string
          sort_weight?: number
          updated_at?: string
          workflow_status?: string
        }
        Update: {
          commercial_notes?: string | null
          created_at?: string
          custom_summary?: string | null
          custom_title?: string | null
          default_execution_id?: string | null
          execution_versions?: NonNullable<Json>
          id?: string
          internal_tags?: string[]
          is_visible?: boolean
          magpie_id?: string
          sort_weight?: number
          updated_at?: string
          workflow_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_local_magpie_id_fkey"
            columns: ["magpie_id"]
            isOneToOne: true
            referencedRelation: "magpie_products"
            referencedColumns: ["magpie_id"]
          },
          {
            foreignKeyName: "product_local_magpie_id_fkey"
            columns: ["magpie_id"]
            isOneToOne: true
            referencedRelation: "v_map_produtos"
            referencedColumns: ["id"]
          },
        ]
      }
      product_types: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          currency: string | null
          fixed_cost: number | null
          guide_allocation: Json | null
          id: string
          margin_calculation: Json | null
          market_pricing: Json | null
          markup_rules: Json | null
          name: string
          per_day_cost: number | null
          status: string
          supplier_id: string | null
          updated_at: string
          variable_cost_per_pax: number | null
          vehicle_allocation: Json | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          fixed_cost?: number | null
          guide_allocation?: Json | null
          id?: string
          margin_calculation?: Json | null
          market_pricing?: Json | null
          markup_rules?: Json | null
          name: string
          per_day_cost?: number | null
          status?: string
          supplier_id?: string | null
          updated_at?: string
          variable_cost_per_pax?: number | null
          vehicle_allocation?: Json | null
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          fixed_cost?: number | null
          guide_allocation?: Json | null
          id?: string
          margin_calculation?: Json | null
          market_pricing?: Json | null
          markup_rules?: Json | null
          name?: string
          per_day_cost?: number | null
          status?: string
          supplier_id?: string | null
          updated_at?: string
          variable_cost_per_pax?: number | null
          vehicle_allocation?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          last_login_at: string | null
          onboarding_completed_at: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          last_login_at?: string | null
          onboarding_completed_at?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          last_login_at?: string | null
          onboarding_completed_at?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      proposal_annotations: {
        Row: {
          author_email: string | null
          author_name: string
          author_type: string
          content: string
          created_at: string
          id: string
          is_resolved: boolean
          level: string
          parent_id: string | null
          proposal_id: string
          target_day_index: number | null
          target_item_index: number | null
        }
        ComputedFields: never
        Insert: {
          author_email?: string | null
          author_name?: string
          author_type?: string
          content?: string
          created_at?: string
          id?: string
          is_resolved?: boolean
          level?: string
          parent_id?: string | null
          proposal_id: string
          target_day_index?: number | null
          target_item_index?: number | null
        }
        Update: {
          author_email?: string | null
          author_name?: string
          author_type?: string
          content?: string
          created_at?: string
          id?: string
          is_resolved?: boolean
          level?: string
          parent_id?: string | null
          proposal_id?: string
          target_day_index?: number | null
          target_item_index?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_annotations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "proposal_annotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_annotations_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_events: {
        Row: {
          actor_email: string | null
          actor_name: string
          created_at: string
          event_type: string
          id: string
          note: string | null
          proposal_id: string
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          actor_name?: string
          created_at?: string
          event_type: string
          id?: string
          note?: string | null
          proposal_id: string
        }
        Update: {
          actor_email?: string | null
          actor_name?: string
          created_at?: string
          event_type?: string
          id?: string
          note?: string | null
          proposal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_events_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_feedback: {
        Row: {
          client_reaction: string | null
          created_at: string | null
          edits_made: Json | null
          id: string
          learnings: string | null
          module_ratings: Json | null
          outcome: string
          proposal_id: string
          recorded_by: string | null
        }
        ComputedFields: never
        Insert: {
          client_reaction?: string | null
          created_at?: string | null
          edits_made?: Json | null
          id?: string
          learnings?: string | null
          module_ratings?: Json | null
          outcome: string
          proposal_id: string
          recorded_by?: string | null
        }
        Update: {
          client_reaction?: string | null
          created_at?: string | null
          edits_made?: Json | null
          id?: string
          learnings?: string | null
          module_ratings?: Json | null
          outcome?: string
          proposal_id?: string
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_feedback_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_references: {
        Row: {
          created_at: string | null
          day_module_ids: string[] | null
          id: string
          proposal_id: string
          reference_program_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          day_module_ids?: string[] | null
          id?: string
          proposal_id: string
          reference_program_id?: string | null
        }
        Update: {
          created_at?: string | null
          day_module_ids?: string[] | null
          id?: string
          proposal_id?: string
          reference_program_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_references_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_references_reference_program_id_fkey"
            columns: ["reference_program_id"]
            isOneToOne: false
            referencedRelation: "reference_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          approved_at: string | null
          booking_id: string | null
          booking_ref: string | null
          brand_logo_url: string | null
          client_email: string | null
          client_name: string
          closing_terms: Json | null
          created_at: string
          created_by: string | null
          date_range: string | null
          days: NonNullable<Json>
          deposit_amount_eur: number | null
          deposit_percent: number
          hero_image_url: string | null
          id: string
          language: string
          lead_id: string | null
          map_stops: NonNullable<Json>
          participants: string | null
          public_token: string
          sent_at: string | null
          status: string
          summary_text: string | null
          title: string
          total_value_eur: number | null
          updated_at: string
          version: number
          wetravel_checkout_url: string | null
          wetravel_trip_url: string | null
          wetravel_trip_uuid: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          booking_id?: string | null
          booking_ref?: string | null
          brand_logo_url?: string | null
          client_email?: string | null
          client_name?: string
          closing_terms?: Json | null
          created_at?: string
          created_by?: string | null
          date_range?: string | null
          days?: NonNullable<Json>
          deposit_amount_eur?: number | null
          deposit_percent?: number
          hero_image_url?: string | null
          id?: string
          language?: string
          lead_id?: string | null
          map_stops?: NonNullable<Json>
          participants?: string | null
          public_token: string
          sent_at?: string | null
          status?: string
          summary_text?: string | null
          title?: string
          total_value_eur?: number | null
          updated_at?: string
          version?: number
          wetravel_checkout_url?: string | null
          wetravel_trip_url?: string | null
          wetravel_trip_uuid?: string | null
        }
        Update: {
          approved_at?: string | null
          booking_id?: string | null
          booking_ref?: string | null
          brand_logo_url?: string | null
          client_email?: string | null
          client_name?: string
          closing_terms?: Json | null
          created_at?: string
          created_by?: string | null
          date_range?: string | null
          days?: NonNullable<Json>
          deposit_amount_eur?: number | null
          deposit_percent?: number
          hero_image_url?: string | null
          id?: string
          language?: string
          lead_id?: string | null
          map_stops?: NonNullable<Json>
          participants?: string | null
          public_token?: string
          sent_at?: string | null
          status?: string
          summary_text?: string | null
          title?: string
          total_value_eur?: number | null
          updated_at?: string
          version?: number
          wetravel_checkout_url?: string | null
          wetravel_trip_url?: string | null
          wetravel_trip_uuid?: string | null
        }
        Relationships: []
      }
      reference_programs: {
        Row: {
          channel: string | null
          client_name: string | null
          created_at: string | null
          dates: string | null
          days: NonNullable<Json>
          doc_type: string | null
          duration_days: number
          id: string
          is_best_of: boolean | null
          language: string
          notes: string | null
          pax: number | null
          segment: string
          signature_elements: string[] | null
          title: string
          updated_at: string | null
          usage_count: number | null
          wetravel_url: string | null
          win_count: number | null
          yt_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: string | null
          client_name?: string | null
          created_at?: string | null
          dates?: string | null
          days: NonNullable<Json>
          doc_type?: string | null
          duration_days: number
          id?: string
          is_best_of?: boolean | null
          language: string
          notes?: string | null
          pax?: number | null
          segment: string
          signature_elements?: string[] | null
          title: string
          updated_at?: string | null
          usage_count?: number | null
          wetravel_url?: string | null
          win_count?: number | null
          yt_id?: string | null
        }
        Update: {
          channel?: string | null
          client_name?: string | null
          created_at?: string | null
          dates?: string | null
          days?: NonNullable<Json>
          doc_type?: string | null
          duration_days?: number
          id?: string
          is_best_of?: boolean | null
          language?: string
          notes?: string | null
          pax?: number | null
          segment?: string
          signature_elements?: string[] | null
          title?: string
          updated_at?: string | null
          usage_count?: number | null
          wetravel_url?: string | null
          win_count?: number | null
          yt_id?: string | null
        }
        Relationships: []
      }
      region_destinations: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          region_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          region_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          region_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "region_destinations_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          code: string
          country: string
          created_at: string
          hero_image_url: string | null
          id: string
          is_active: boolean
          name: string
          slug: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          country?: string
          created_at?: string
          hero_image_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug?: string | null
          sort_order?: number
        }
        Update: {
          code?: string
          country?: string
          created_at?: string
          hero_image_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      report_fields: {
        Row: {
          agg_expr: string | null
          data_type: string
          detail_default: boolean
          field_group: string
          filterable: boolean
          format: string
          groupable: boolean
          id: string
          is_active: boolean
          is_financial: boolean
          key: string
          kind: string
          label_en: string
          label_pt: string
          options_source: Json | null
          report_type: string
          sort_order: number
          sortable: boolean
          sql_expr: string | null
          summary_default: boolean
        }
        ComputedFields: never
        Insert: {
          agg_expr?: string | null
          data_type: string
          detail_default?: boolean
          field_group: string
          filterable?: boolean
          format?: string
          groupable?: boolean
          id?: string
          is_active?: boolean
          is_financial?: boolean
          key: string
          kind: string
          label_en: string
          label_pt: string
          options_source?: Json | null
          report_type: string
          sort_order?: number
          sortable?: boolean
          sql_expr?: string | null
          summary_default?: boolean
        }
        Update: {
          agg_expr?: string | null
          data_type?: string
          detail_default?: boolean
          field_group?: string
          filterable?: boolean
          format?: string
          groupable?: boolean
          id?: string
          is_active?: boolean
          is_financial?: boolean
          key?: string
          kind?: string
          label_en?: string
          label_pt?: string
          options_source?: Json | null
          report_type?: string
          sort_order?: number
          sortable?: boolean
          sql_expr?: string | null
          summary_default?: boolean
        }
        Relationships: []
      }
      sales_agent_items: {
        Row: {
          context: Json | null
          decided_at: string | null
          decision: string | null
          first_seen_at: string
          id: string
          item_key: string
          last_seen_at: string
          next_check_at: string | null
          notified_at: string | null
          notify_count: number | null
          priority: number | null
          run_id: string | null
          signal: string
          snooze_until: string | null
          source: string
          stage: string | null
          status: string
          suggested_action: string | null
          title: string
          trip_start: string | null
          yt_ref: string | null
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          decided_at?: string | null
          decision?: string | null
          first_seen_at?: string
          id?: string
          item_key: string
          last_seen_at?: string
          next_check_at?: string | null
          notified_at?: string | null
          notify_count?: number | null
          priority?: number | null
          run_id?: string | null
          signal: string
          snooze_until?: string | null
          source: string
          stage?: string | null
          status?: string
          suggested_action?: string | null
          title: string
          trip_start?: string | null
          yt_ref?: string | null
        }
        Update: {
          context?: Json | null
          decided_at?: string | null
          decision?: string | null
          first_seen_at?: string
          id?: string
          item_key?: string
          last_seen_at?: string
          next_check_at?: string | null
          notified_at?: string | null
          notify_count?: number | null
          priority?: number | null
          run_id?: string | null
          signal?: string
          snooze_until?: string | null
          source?: string
          stage?: string | null
          status?: string
          suggested_action?: string | null
          title?: string
          trip_start?: string | null
          yt_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_agent_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "sales_agent_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_agent_runs: {
        Row: {
          agent_label: string | null
          finished_at: string | null
          id: string
          inbox_watermark: string | null
          items_due: number | null
          items_new: number | null
          notified: boolean | null
          run_mode: string
          started_at: string
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          agent_label?: string | null
          finished_at?: string | null
          id?: string
          inbox_watermark?: string | null
          items_due?: number | null
          items_new?: number | null
          notified?: boolean | null
          run_mode: string
          started_at?: string
          summary?: string | null
        }
        Update: {
          agent_label?: string | null
          finished_at?: string | null
          id?: string
          inbox_watermark?: string | null
          items_due?: number | null
          items_new?: number | null
          notified?: boolean | null
          run_mode?: string
          started_at?: string
          summary?: string | null
        }
        Relationships: []
      }
      saved_reports: {
        Row: {
          category: string
          created_at: string
          definition: NonNullable<Json>
          id: string
          is_suggested: boolean
          name: string
          note: string | null
          owner_id: string | null
          report_type: string
          sort_order: number
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          definition: NonNullable<Json>
          id?: string
          is_suggested?: boolean
          name: string
          note?: string | null
          owner_id?: string | null
          report_type: string
          sort_order?: number
          updated_at?: string
          visibility?: string
        }
        Update: {
          category?: string
          created_at?: string
          definition?: NonNullable<Json>
          id?: string
          is_suggested?: boolean
          name?: string
          note?: string | null
          owner_id?: string | null
          report_type?: string
          sort_order?: number
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_reports_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      signature_elements: {
        Row: {
          code: string
          created_at: string | null
          description: string
          id: string
          name: string
          segments: string[] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          description: string
          id?: string
          name: string
          segments?: string[] | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          description?: string
          id?: string
          name?: string
          segments?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      supplier_files: {
        Row: {
          created_at: string
          file_name: string
          file_type: string | null
          file_url: string | null
          id: string
          size_bytes: number | null
          storage_path: string | null
          supplier_id: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_type?: string | null
          file_url?: string | null
          id?: string
          size_bytes?: number | null
          storage_path?: string | null
          supplier_id: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_type?: string | null
          file_url?: string | null
          id?: string
          size_bytes?: number | null
          storage_path?: string | null
          supplier_id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_files_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_links: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          supplier_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          supplier_id: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          supplier_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_links_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_regions: {
        Row: {
          created_at: string
          region_id: string
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          region_id: string
          supplier_id: string
        }
        Update: {
          created_at?: string
          region_id?: string
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_regions_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_regions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_scores: {
        Row: {
          classification: string | null
          created_at: string
          id: string
          is_selected: boolean | null
          notes: string | null
          occurrences: number | null
          qualification: string | null
          scored_by: string | null
          scores: NonNullable<Json>
          supplier_id: string
          updated_at: string
          weighted_average: number | null
        }
        ComputedFields: never
        Insert: {
          classification?: string | null
          created_at?: string
          id?: string
          is_selected?: boolean | null
          notes?: string | null
          occurrences?: number | null
          qualification?: string | null
          scored_by?: string | null
          scores?: NonNullable<Json>
          supplier_id: string
          updated_at?: string
          weighted_average?: number | null
        }
        Update: {
          classification?: string | null
          created_at?: string
          id?: string
          is_selected?: boolean | null
          notes?: string | null
          occurrences?: number | null
          qualification?: string | null
          scored_by?: string | null
          scores?: NonNullable<Json>
          supplier_id?: string
          updated_at?: string
          weighted_average?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_scores_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: true
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_services: {
        Row: {
          booking_conditions: string | null
          cancellation_policy: string | null
          category: string
          created_at: string
          created_by: string | null
          currency: string | null
          description: string | null
          duration: string | null
          id: string
          image_url: string | null
          name: string
          notes: string | null
          payment_conditions: string | null
          price: number | null
          price_child: number | null
          price_unit: string | null
          refund_policy: string | null
          status: string
          supplier_id: string
          updated_at: string
          validity_end: string | null
          validity_start: string | null
        }
        ComputedFields: never
        Insert: {
          booking_conditions?: string | null
          cancellation_policy?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          image_url?: string | null
          name: string
          notes?: string | null
          payment_conditions?: string | null
          price?: number | null
          price_child?: number | null
          price_unit?: string | null
          refund_policy?: string | null
          status?: string
          supplier_id: string
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Update: {
          booking_conditions?: string | null
          cancellation_policy?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          description?: string | null
          duration?: string | null
          id?: string
          image_url?: string | null
          name?: string
          notes?: string | null
          payment_conditions?: string | null
          price?: number | null
          price_child?: number | null
          price_unit?: string | null
          refund_policy?: string | null
          status?: string
          supplier_id?: string
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_services_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          cancellation_policy: string | null
          category: string
          commission_structure: Json | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          contract_type: string | null
          country: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          id: string
          ideal_for: Json | null
          market_pricing: Json | null
          name: string
          net_rates: Json | null
          notes: string | null
          status: string
          updated_at: string
          validity_end: string | null
          validity_start: string | null
        }
        ComputedFields: never
        Insert: {
          cancellation_policy?: string | null
          category?: string
          commission_structure?: Json | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_type?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          id?: string
          ideal_for?: Json | null
          market_pricing?: Json | null
          name: string
          net_rates?: Json | null
          notes?: string | null
          status?: string
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Update: {
          cancellation_policy?: string | null
          category?: string
          commission_structure?: Json | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_type?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          id?: string
          ideal_for?: Json | null
          market_pricing?: Json | null
          name?: string
          net_rates?: Json | null
          notes?: string | null
          status?: string
          updated_at?: string
          validity_end?: string | null
          validity_start?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      sync_queue: {
        Row: {
          attempts: number
          entity: string
          entity_id: string
          fields: string[]
          id: number
          last_error: string | null
          next_attempt_at: string
          reason: string | null
          requested_at: string
          status: string
          target: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          entity: string
          entity_id: string
          fields?: string[]
          id?: number
          last_error?: string | null
          next_attempt_at?: string
          reason?: string | null
          requested_at?: string
          status?: string
          target: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          entity?: string
          entity_id?: string
          fields?: string[]
          id?: number
          last_error?: string | null
          next_attempt_at?: string
          reason?: string | null
          requested_at?: string
          status?: string
          target?: string
          updated_at?: string
        }
        Relationships: []
      }
      sync_reconcile_runs: {
        Row: {
          emailed: boolean
          error: string | null
          finished_at: string | null
          id: string
          report: NonNullable<Json>
          started_at: string
          stats: NonNullable<Json>
          trigger: string | null
        }
        ComputedFields: never
        Insert: {
          emailed?: boolean
          error?: string | null
          finished_at?: string | null
          id?: string
          report?: NonNullable<Json>
          started_at?: string
          stats?: NonNullable<Json>
          trigger?: string | null
        }
        Update: {
          emailed?: boolean
          error?: string | null
          finished_at?: string | null
          id?: string
          report?: NonNullable<Json>
          started_at?: string
          stats?: NonNullable<Json>
          trigger?: string | null
        }
        Relationships: []
      }
      sync_worker_config: {
        Row: {
          created_at: string
          id: number
          secret: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          secret?: string
        }
        Update: {
          created_at?: string
          id?: number
          secret?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      tasks: {
        Row: {
          all_day: boolean
          assigned_to: string | null
          assignee_emails: string[] | null
          category: string | null
          completed: boolean
          created_at: string
          created_by: string | null
          creator_email: string | null
          description: string | null
          due_at: string | null
          due_date: string | null
          id: string
          lead_id: string | null
          nethunt_record_id: string | null
          nethunt_record_links: Json | null
          nethunt_synced_at: string | null
          nethunt_updated_at: string | null
          priority: string | null
          status: string
          team: string | null
          title: string
          trip_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          assigned_to?: string | null
          assignee_emails?: string[] | null
          category?: string | null
          completed?: boolean
          created_at?: string
          created_by?: string | null
          creator_email?: string | null
          description?: string | null
          due_at?: string | null
          due_date?: string | null
          id?: string
          lead_id?: string | null
          nethunt_record_id?: string | null
          nethunt_record_links?: Json | null
          nethunt_synced_at?: string | null
          nethunt_updated_at?: string | null
          priority?: string | null
          status?: string
          team?: string | null
          title?: string
          trip_id?: string | null
          updated_at?: string
        }
        Update: {
          all_day?: boolean
          assigned_to?: string | null
          assignee_emails?: string[] | null
          category?: string | null
          completed?: boolean
          created_at?: string
          created_by?: string | null
          creator_email?: string | null
          description?: string | null
          due_at?: string | null
          due_date?: string | null
          id?: string
          lead_id?: string | null
          nethunt_record_id?: string | null
          nethunt_record_links?: Json | null
          nethunt_synced_at?: string | null
          nethunt_updated_at?: string | null
          priority?: string | null
          status?: string
          team?: string | null
          title?: string
          trip_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "tasks_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      travel_plans: {
        Row: {
          client_name: string
          created_at: string
          created_by: string | null
          days: NonNullable<Json>
          end_date: string | null
          extra_instructions: string | null
          file_id: string | null
          id: string
          lead_id: string
          narrative: string | null
          pax: string | null
          start_date: string | null
          status: string
          trip_title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          client_name?: string
          created_at?: string
          created_by?: string | null
          days?: NonNullable<Json>
          end_date?: string | null
          extra_instructions?: string | null
          file_id?: string | null
          id?: string
          lead_id: string
          narrative?: string | null
          pax?: string | null
          start_date?: string | null
          status?: string
          trip_title?: string
          updated_at?: string
          version?: number
        }
        Update: {
          client_name?: string
          created_at?: string
          created_by?: string | null
          days?: NonNullable<Json>
          end_date?: string | null
          extra_instructions?: string | null
          file_id?: string | null
          id?: string
          lead_id?: string
          narrative?: string | null
          pax?: string | null
          start_date?: string | null
          status?: string
          trip_title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "travel_plans_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "travel_plans_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "travel_plans_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "travel_plans_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "travel_plans_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      trip_itinerary_items: {
        Row: {
          created_at: string
          day_number: number
          description: string | null
          end_time: string | null
          id: string
          location: string | null
          net_total: number
          notes: string | null
          num_people: number
          paid_amount: number
          payment_status: string
          reservation_status: string
          sort_order: number | null
          start_time: string | null
          supplier: string | null
          title: string
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_number: number
          description?: string | null
          end_time?: string | null
          id?: string
          location?: string | null
          net_total?: number
          notes?: string | null
          num_people?: number
          paid_amount?: number
          payment_status?: string
          reservation_status?: string
          sort_order?: number | null
          start_time?: string | null
          supplier?: string | null
          title?: string
          trip_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          description?: string | null
          end_time?: string | null
          id?: string
          location?: string | null
          net_total?: number
          notes?: string | null
          num_people?: number
          paid_amount?: number
          payment_status?: string
          reservation_status?: string
          sort_order?: number | null
          start_time?: string | null
          supplier?: string | null
          title?: string
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_itinerary_items_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_operations: {
        Row: {
          booking_status: string
          cost_item_id: string
          created_at: string
          id: string
          invoice_file_name: string | null
          invoice_file_url: string | null
          invoice_status: string
          payment_status: string
          schedule_time: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_status?: string
          cost_item_id: string
          created_at?: string
          id?: string
          invoice_file_name?: string | null
          invoice_file_url?: string | null
          invoice_status?: string
          payment_status?: string
          schedule_time?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          booking_status?: string
          cost_item_id?: string
          created_at?: string
          id?: string
          invoice_file_name?: string | null
          invoice_file_url?: string | null
          invoice_status?: string
          payment_status?: string
          schedule_time?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_operations_cost_item_id_fkey"
            columns: ["cost_item_id"]
            isOneToOne: true
            referencedRelation: "cost_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_operations_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          blocker_note: string | null
          budget_level: string | null
          checklist_items: Json | null
          client_name: string
          created_at: string
          created_by: string | null
          destination: string | null
          end_date: string | null
          has_blocker: boolean | null
          id: string
          lead_id: string | null
          notes: string | null
          pax: number | null
          sales_owner: string | null
          start_date: string | null
          status: string
          total_value: number | null
          trip_code: string
          updated_at: string
          urgency: string | null
        }
        ComputedFields: never
        Insert: {
          blocker_note?: string | null
          budget_level?: string | null
          checklist_items?: Json | null
          client_name?: string
          created_at?: string
          created_by?: string | null
          destination?: string | null
          end_date?: string | null
          has_blocker?: boolean | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          pax?: number | null
          sales_owner?: string | null
          start_date?: string | null
          status?: string
          total_value?: number | null
          trip_code?: string
          updated_at?: string
          urgency?: string | null
        }
        Update: {
          blocker_note?: string | null
          budget_level?: string | null
          checklist_items?: Json | null
          client_name?: string
          created_at?: string
          created_by?: string | null
          destination?: string | null
          end_date?: string | null
          has_blocker?: boolean | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          pax?: number | null
          sales_owner?: string | null
          start_date?: string | null
          status?: string
          total_value?: number | null
          trip_code?: string
          updated_at?: string
          urgency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trips_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trips_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trips_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "trips_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "trips_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "trips_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      used_photos: {
        Row: {
          created_at: string
          id: string
          lead_id: string | null
          photo_id: string
          photo_url: string
          proposal_id: string | null
          used_in: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead_id?: string | null
          photo_id: string
          photo_url: string
          proposal_id?: string | null
          used_in?: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string | null
          photo_id?: string
          photo_url?: string
          proposal_id?: string | null
          used_in?: string
        }
        Relationships: [
          {
            foreignKeyName: "used_photos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "used_photos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "used_photos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "used_photos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "used_photos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "used_photos_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_custom_roles: {
        Row: {
          created_at: string
          id: string
          role_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role_code: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role_code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_custom_roles_role_code_fkey"
            columns: ["role_code"]
            isOneToOne: false
            referencedRelation: "app_roles"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "user_custom_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          last_sent_at: string | null
          role_code: string
          status: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          last_sent_at?: string | null
          role_code?: string
          status?: string
          token?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          last_sent_at?: string | null
          role_code?: string
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_invites_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workbench_alerts: {
        Row: {
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          lead_id: string
          next_step: string | null
          reason: string
          side: string
          snoozed_until: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          lead_id: string
          next_step?: string | null
          reason: string
          side: string
          snoozed_until?: string | null
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          lead_id?: string
          next_step?: string | null
          reason?: string
          side?: string
          snoozed_until?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "workbench_alerts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workbench_alerts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_alerts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_alerts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_alerts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      workbench_auto_log: {
        Row: {
          created_at: string
          created_by_agent: string
          id: string
          lead_id: string
          reversible: boolean
          side: string
          trace: string | null
          what: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by_agent: string
          id?: string
          lead_id: string
          reversible?: boolean
          side: string
          trace?: string | null
          what: string
        }
        Update: {
          created_at?: string
          created_by_agent?: string
          id?: string
          lead_id?: string
          reversible?: boolean
          side?: string
          trace?: string | null
          what?: string
        }
        Relationships: [
          {
            foreignKeyName: "workbench_auto_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workbench_auto_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_auto_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_auto_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_auto_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      workbench_checklist: {
        Row: {
          id: string
          item_key: string
          label: string
          lead_id: string
          note: string | null
          source: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_key: string
          label: string
          lead_id: string
          note?: string | null
          source?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          item_key?: string
          label?: string
          lead_id?: string
          note?: string | null
          source?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workbench_checklist_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workbench_checklist_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_checklist_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_checklist_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_checklist_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      workbench_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      workbench_threads: {
        Row: {
          ai_checked: string | null
          ai_reading: string | null
          ball: string
          from_email: string | null
          from_name: string | null
          gmail_thread_id: string
          id: string
          in_inbox: boolean
          last_message_at: string | null
          lead_id: string | null
          mailbox: string
          message_count: number
          snippet: string | null
          subject: string
          updated_at: string
          urgency: string
          urgency_reason: string | null
          yt_ref: string | null
        }
        ComputedFields: never
        Insert: {
          ai_checked?: string | null
          ai_reading?: string | null
          ball?: string
          from_email?: string | null
          from_name?: string | null
          gmail_thread_id: string
          id?: string
          in_inbox?: boolean
          last_message_at?: string | null
          lead_id?: string | null
          mailbox: string
          message_count?: number
          snippet?: string | null
          subject?: string
          updated_at?: string
          urgency?: string
          urgency_reason?: string | null
          yt_ref?: string | null
        }
        Update: {
          ai_checked?: string | null
          ai_reading?: string | null
          ball?: string
          from_email?: string | null
          from_name?: string | null
          gmail_thread_id?: string
          id?: string
          in_inbox?: boolean
          last_message_at?: string | null
          lead_id?: string | null
          mailbox?: string
          message_count?: number
          snippet?: string | null
          subject?: string
          updated_at?: string
          urgency?: string
          urgency_reason?: string | null
          yt_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workbench_threads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workbench_threads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "rpt_files"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_threads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_agent_task_queue"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_threads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_economics"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "workbench_threads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_lead_outcomes"
            referencedColumns: ["lead_id"]
          },
        ]
      }
      ytb_activity_log: {
        Row: {
          action: string
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_type: string | null
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      ytb_categories: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      ytb_classification_values: {
        Row: {
          classification_id: string
          id: string
          sort_order: number
          value: string
        }
        ComputedFields: never
        Insert: {
          classification_id: string
          id?: string
          sort_order?: number
          value: string
        }
        Update: {
          classification_id?: string
          id?: string
          sort_order?: number
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "ytb_classification_values_classification_id_fkey"
            columns: ["classification_id"]
            isOneToOne: false
            referencedRelation: "ytb_classifications"
            referencedColumns: ["id"]
          },
        ]
      }
      ytb_classifications: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      ytb_document_categories: {
        Row: {
          category_id: string
          document_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          document_id: string
        }
        Update: {
          category_id?: string
          document_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ytb_document_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "ytb_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ytb_document_categories_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "ytb_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ytb_document_versions: {
        Row: {
          content: string | null
          created_at: string
          document_id: string
          edited_by: string | null
          file_path: string | null
          id: string
          title: string | null
          url: string | null
          version_number: number
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          document_id: string
          edited_by?: string | null
          file_path?: string | null
          id?: string
          title?: string | null
          url?: string | null
          version_number?: number
        }
        Update: {
          content?: string | null
          created_at?: string
          document_id?: string
          edited_by?: string | null
          file_path?: string | null
          id?: string
          title?: string | null
          url?: string | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "ytb_document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "ytb_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ytb_documents: {
        Row: {
          confidentiality: string
          content: string | null
          created_at: string
          created_by: string | null
          description: string | null
          file_name: string | null
          file_path: string | null
          file_size: number | null
          folder_id: string | null
          id: string
          is_deleted: boolean
          status: string
          tags: string[]
          title: string
          type: string
          updated_at: string
          updated_by: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          confidentiality?: string
          content?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string | null
          file_path?: string | null
          file_size?: number | null
          folder_id?: string | null
          id?: string
          is_deleted?: boolean
          status?: string
          tags?: string[]
          title: string
          type?: string
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Update: {
          confidentiality?: string
          content?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string | null
          file_path?: string | null
          file_size?: number | null
          folder_id?: string | null
          id?: string
          is_deleted?: boolean
          status?: string
          tags?: string[]
          title?: string
          type?: string
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ytb_documents_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "ytb_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      ytb_embeddings: {
        Row: {
          chunk_index: number
          chunk_text: string
          created_at: string
          document_id: string
          embedding: string | null
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          chunk_index?: number
          chunk_text: string
          created_at?: string
          document_id: string
          embedding?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          chunk_index?: number
          chunk_text?: string
          created_at?: string
          document_id?: string
          embedding?: string | null
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ytb_embeddings_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "ytb_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ytb_folders: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_deleted: boolean
          name: string
          parent_folder_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_deleted?: boolean
          name: string
          parent_folder_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_deleted?: boolean
          name?: string
          parent_folder_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ytb_folders_parent_folder_id_fkey"
            columns: ["parent_folder_id"]
            isOneToOne: false
            referencedRelation: "ytb_folders"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      platform_feedback_overview: {
        Row: {
          app_version: string | null
          assignee_id: string | null
          assignee_name: string | null
          attachments_count: number | null
          browser: string | null
          comments_count: number | null
          created_at: string | null
          description: string | null
          duplicate_of: string | null
          effort: string | null
          id: string | null
          lead_ref: string | null
          locale: string | null
          module: string | null
          os: string | null
          page_route: string | null
          page_title: string | null
          page_url: string | null
          priority: Database["public"]["Enums"]["feedback_priority"] | null
          ref: string | null
          reported_by: string | null
          reporter_email: string | null
          reporter_name: string | null
          reporter_roles: string[] | null
          resolution_note: string | null
          resolved_at: string | null
          screen: string | null
          severity: Database["public"]["Enums"]["feedback_severity"] | null
          status: Database["public"]["Enums"]["feedback_status"] | null
          tags: string[] | null
          target_release: string | null
          timezone: string | null
          title: string | null
          triaged_at: string | null
          type: Database["public"]["Enums"]["feedback_type"] | null
          updated_at: string | null
          user_agent: string | null
          video_url: string | null
          viewport: string | null
          votes: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "platform_feedback_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "platform_feedback"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_feedback_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "platform_feedback_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      rpt_files: {
        Row: {
          amount_due: number | null
          below_min_margin: boolean | null
          budget_tier: string | null
          client_email: string | null
          client_name: string | null
          client_type: string | null
          close_date: string | null
          comfort_tier: string | null
          costed_items: number | null
          created_at: string | null
          created_date: string | null
          dates_type: string | null
          days_in_stage: number | null
          days_to_decision: number | null
          first_paid_at: string | null
          first_sent_at: string | null
          is_costed: boolean | null
          last_paid_at: string | null
          lead_code: string | null
          lead_id: string | null
          lead_time_days: number | null
          lost: boolean | null
          margin_pct: number | null
          net_total: number | null
          nethunt_stage: string | null
          number_of_days: number | null
          owner_id: string | null
          owner_name: string | null
          paid_status: string | null
          paid_total: number | null
          partner_id: string | null
          partner_name: string | null
          pax_adults: number | null
          pax_children: number | null
          pax_infants: number | null
          pax_total: number | null
          payments_count: number | null
          product_type: string | null
          product_type_id: string | null
          profit_total: number | null
          proposals_sent: number | null
          proposals_total: number | null
          pvp_total: number | null
          refund_total: number | null
          region_codes: string[] | null
          regions: string | null
          source: string | null
          stage_code: string | null
          stage_entered_at: string | null
          stage_group: string | null
          stage_label: string | null
          status: string | null
          trip_finish: string | null
          trip_start: string | null
          updated_at: string | null
          won: boolean | null
          yt_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "leads_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_product_type_id_fkey"
            columns: ["product_type_id"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["id"]
          },
        ]
      }
      v_agent_task_queue: {
        Row: {
          action_label: string | null
          all_day: boolean | null
          assignee_emails: string[] | null
          client_name: string | null
          completed: boolean | null
          creator_email: string | null
          current_stage_code: string | null
          declared_stage_code: string | null
          description: string | null
          draft_action_type: string | null
          draft_id: string | null
          draft_status: string | null
          draft_updated_at: string | null
          due_at: string | null
          is_ai_task: boolean | null
          lead_id: string | null
          lead_nethunt_record_id: string | null
          nethunt_stage: string | null
          nethunt_task_id: string | null
          next_stage_code: string | null
          priority: string | null
          queue_state: string | null
          stage_group: string | null
          task_id: string | null
          task_updated_at: string | null
          title: string | null
          trip_finish: string | null
          trip_start: string | null
          yt_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ai_usage: {
        Row: {
          actor_email: string | null
          agent_label: string | null
          calls: number | null
          cost_usd: number | null
          created_at: string | null
          duration_s: number | null
          ended_at: string | null
          id: string | null
          input_tokens: number | null
          last_heartbeat_at: string | null
          lead_code: string | null
          live_status: string | null
          meta: Json | null
          model: string | null
          output_tokens: number | null
          provider: string | null
          session_key: string | null
          source: string | null
          started_at: string | null
          status: string | null
          summary: string | null
          surface: string | null
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          agent_label?: string | null
          calls?: number | null
          cost_usd?: number | null
          created_at?: string | null
          duration_s?: never
          ended_at?: string | null
          id?: string | null
          input_tokens?: number | null
          last_heartbeat_at?: string | null
          lead_code?: string | null
          live_status?: never
          meta?: Json | null
          model?: string | null
          output_tokens?: number | null
          provider?: string | null
          session_key?: string | null
          source?: string | null
          started_at?: string | null
          status?: string | null
          summary?: string | null
          surface?: string | null
        }
        Update: {
          actor_email?: string | null
          agent_label?: string | null
          calls?: number | null
          cost_usd?: number | null
          created_at?: string | null
          duration_s?: never
          ended_at?: string | null
          id?: string | null
          input_tokens?: number | null
          last_heartbeat_at?: string | null
          lead_code?: string | null
          live_status?: never
          meta?: Json | null
          model?: string | null
          output_tokens?: number | null
          provider?: string | null
          session_key?: string | null
          source?: string | null
          started_at?: string | null
          status?: string | null
          summary?: string | null
          surface?: string | null
        }
        Relationships: []
      }
      v_conversion_by_segment: {
        Row: {
          abaixo_do_minimo: number | null
          amostra_suficiente: boolean | null
          decididas: number | null
          dias_ate_decisao: number | null
          dimension: string | null
          ganhas: number | null
          leads: number | null
          margem_media: number | null
          segment: string | null
          taxa_conversao: number | null
          valor_medio: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_lead_economics: {
        Row: {
          costed_items: number | null
          costing_version: number | null
          lead_id: string | null
          margin_pct: number | null
          net_total: number | null
          profit_total: number | null
          pvp_total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_lead_outcomes: {
        Row: {
          annotations: number | null
          budget_level: string | null
          client_name: string | null
          client_type: string | null
          close_date: string | null
          close_date_invalida: boolean | null
          created_at: string | null
          days_to_decision: number | null
          destination: string | null
          first_open_at: string | null
          hours_to_first_open: number | null
          is_historical: boolean | null
          lead_id: string | null
          margin_pct: number | null
          net_total: number | null
          number_of_days: number | null
          opens: number | null
          pax: number | null
          profit_total: number | null
          proposals_sent: number | null
          pvp_total: number | null
          sales_owner: string | null
          source: string | null
          status: string | null
          value_band: string | null
          won: boolean | null
          yt_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_learning_signal_health: {
        Row: {
          fonte: string | null
          nota: string | null
          registos: number | null
          sinal: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_map_experiencias: {
        Row: {
          cat: string | null
          city: string | null
          description: string | null
          dest: string | null
          docs: number | null
          drive_url: string | null
          dur: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          name: string | null
          price: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_map_fses: {
        Row: {
          cat: string | null
          city: string | null
          description: string | null
          dest: string | null
          docs: number | null
          drive_url: string | null
          dur: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          name: string | null
          price: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_map_pending_geocode: {
        Row: {
          query: string | null
          source: Database["public"]["Enums"]["map_source"] | null
          source_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_map_produto_stops: {
        Row: {
          label: string | null
          latitude: number | null
          longitude: number | null
          ord: number | null
          product_ref: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_map_produtos: {
        Row: {
          addresses: Json | null
          cat: string | null
          city: string | null
          description: string | null
          dest: string | null
          docs: number | null
          drive_url: string | null
          dur: string | null
          id: string | null
          images: Json | null
          latitude: number | null
          longitude: number | null
          name: string | null
          price: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      activate_decision_auto_close: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ai_usage_heartbeat: {
        Args: {
          p_actor_email?: string
          p_agent_label?: string
          p_calls_inc?: number
          p_cost_usd?: number
          p_input_tokens?: number
          p_lead_code?: string
          p_meta?: Json
          p_model?: string
          p_output_tokens?: number
          p_provider?: string
          p_session_key: string
          p_source: string
          p_status?: string
          p_summary?: string
          p_surface?: string
        }
        Returns: string
      }
      assert_cockpit_decision_access: {
        Args: { p_id: string }
        Returns: undefined
      }
      audit_api_grants: {
        Args: Record<PropertyKey, never>
        Returns: {
          anon_select: boolean
          authenticated_crud: boolean
          kind: string
          relation: string
          rls_enabled: boolean
          service_role_crud: boolean
        }[]
      }
      bokun_try_lock: { Args: { p_seconds?: number }; Returns: boolean }
      can_read_decision: { Args: { p_side: string }; Returns: boolean }
      can_use_finance: { Args: { _user_id: string }; Returns: boolean }
      can_use_workbench: { Args: { _user_id: string }; Returns: boolean }
      can_view_feedback: { Args: { _feedback_id: string }; Returns: boolean }
      claim_decision_execution: {
        Args: { p_id: string; p_send_now?: boolean }
        Returns: Json
      }
      claim_sync_items: {
        Args: { p_limit?: number; p_target: string }
        Returns: {
          attempts: number
          entity: string
          entity_id: string
          fields: string[]
          id: number
          last_error: string | null
          next_attempt_at: string
          reason: string | null
          requested_at: string
          status: string
          target: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "sync_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      complete_sync_item: {
        Args: { p_error?: string; p_id: number; p_success: boolean }
        Returns: boolean
      }
      create_lead_version: {
        Args: {
          p_ai?: Json
          p_from_version: number
          p_lead_id: string
          p_public_token?: string
        }
        Returns: number
      }
      current_agent_key: {
        Args: Record<PropertyKey, never>
        Returns: {
          agent_label: string
          id: string
          model: string
          name: string
          scopes: string[]
        }[]
      }
      decision_action: {
        Args: {
          p_action: string
          p_id: string
          p_note?: string
          p_prepared?: Json
          p_until?: string
        }
        Returns: Json
      }
      decision_action_original: {
        Args: {
          p_action: string
          p_id: string
          p_note?: string
          p_prepared?: Json
          p_until?: string
        }
        Returns: Json
      }
      decision_close_candidate: {
        Args: {
          d: Omit<
            Database["public"]["Tables"]["decisions"]["Row"],
            Database["public"]["Tables"]["decisions"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      decision_safe_date: { Args: { p: string }; Returns: string }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      dispatch_scheduled_decisions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      enqueue_sync: {
        Args: {
          p_entity: string
          p_entity_id: string
          p_fields?: string[]
          p_reason?: string
          p_target: string
        }
        Returns: undefined
      }
      feedback_is_new: { Args: { _feedback_id: string }; Returns: boolean }
      finish_decision_execution: {
        Args: {
          p_error?: string
          p_id: string
          p_result?: Json
          p_retry_safe?: boolean
          p_token: string
        }
        Returns: undefined
      }
      get_sync_status: {
        Args: { p_entity_id: string; p_target: string }
        Returns: {
          attempts: number
          last_error: string
          next_attempt_at: string
          requested_at: string
          status: string
          updated_at: string
        }[]
      }
      get_sync_worker_secret: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      gmail_labels_lock: { Args: { p_mailbox: string }; Returns: boolean }
      gmail_labels_seed: { Args: { p_mailbox: string }; Returns: number }
      grant_invite_role: {
        Args: { _invite_id: string; _role_code: string; _user_id: string }
        Returns: undefined
      }
      guide_ack_changes: { Args: { p_service: string }; Returns: undefined }
      guide_category_pattern: { Args: { p_category: string }; Returns: string }
      guide_clock: {
        Args: { p_kind: string; p_service: string }
        Returns: Json
      }
      guide_delete_entry: { Args: { p_entry: string }; Returns: undefined }
      guide_entry_apply_ops: { Args: { p_entry: string }; Returns: Json }
      guide_ops_recompute: { Args: { p_op: string }; Returns: undefined }
      guide_own_service: {
        Args: { p_service: string }
        Returns: {
          arrived_at: string | null
          client_label: string | null
          created_at: string
          day_number: number
          departed_at: string | null
          duration: string
          expected_end: string | null
          fee_cents: number
          guide_id: string | null
          id: string
          is_test: boolean
          lead_id: string
          mbway_cents: number
          note: string | null
          ok_at: string | null
          ok_by: string | null
          pending_changes: NonNullable<Json>
          pickup_location: string | null
          pickup_time: string | null
          programme: NonNullable<Json>
          service_date: string | null
          status: string
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle: string | null
          vehicle_kind: string
          vehicle_pickup_place: string | null
          vehicle_pickup_time: string | null
          vehicle_return_place: string | null
        }
        SetofOptions: {
          from: "*"
          to: "guide_services"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      guide_portal_data: { Args: Record<PropertyKey, never>; Returns: Json }
      guide_save_entry: {
        Args: {
          p_amount_cents: number
          p_category: string
          p_description: string
          p_doc_number: string
          p_entry: string
          p_entry_date: string
          p_kind: string
          p_nif: string
          p_photo_path: string
          p_service: string
        }
        Returns: Json
      }
      guide_save_vehicle_log: {
        Args: {
          p_damage: string
          p_exterior: string
          p_fuel: string
          p_interior: string
          p_keys: string
          p_kind: string
          p_km: number
          p_photos: string[]
          p_service: string
        }
        Returns: undefined
      }
      guide_service_view: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["guide_services"]["Row"],
            Database["public"]["Tables"]["guide_services"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      guide_set_language: { Args: { p_language: string }; Returns: undefined }
      guide_whoami: { Args: Record<PropertyKey, never>; Returns: Json }
      has_any_role: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_guide: { Args: { _user_id: string }; Returns: boolean }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_agent_user: { Args: { _user_id: string }; Returns: boolean }
      is_chat_relay: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_cockpit_human: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_finance_human: { Args: { _user_id: string }; Returns: boolean }
      is_internal_user: { Args: { _user_id: string }; Returns: boolean }
      is_sync_admin: { Args: { _user_id: string }; Returns: boolean }
      lead_live_pvp: { Args: { p_lead_id: string }; Returns: number }
      list_public_feedback: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          module: string
          ref: string
          reported_by: string
          severity: Database["public"]["Enums"]["feedback_severity"]
          status: Database["public"]["Enums"]["feedback_status"]
          title: string
          type: Database["public"]["Enums"]["feedback_type"]
          votes: number
        }[]
      }
      map_destino: { Args: { region: string }; Returns: string }
      map_destino_from_district: { Args: { district: string }; Returns: string }
      map_destino_resolved: {
        Args: { district: string; region: string }
        Returns: string
      }
      mcp_actor_label: { Args: Record<PropertyKey, never>; Returns: string }
      mcp_apply_human_decision: {
        Args: {
          p_action: string
          p_id: string
          p_note?: string
          p_quote: string
          p_until?: string
        }
        Returns: Json
      }
      mcp_can_use_decisions: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      mcp_decision_by_dedupe: {
        Args: { p_kind: string; p_lead: string; p_reason: string }
        Returns: Json
      }
      mcp_decision_updates: {
        Args: { p_limit?: number; p_since: string }
        Returns: Json
      }
      mcp_list_decisions: {
        Args: {
          p_kind?: string
          p_lead?: string
          p_limit?: number
          p_older_than_days?: number
          p_side?: string
          p_status?: string
          p_updated_since?: string
        }
        Returns: Json
      }
      mcp_set_decision_meta: {
        Args: {
          p_checked_note: string
          p_close_params: Json
          p_close_rule: string
          p_dedupe: string
          p_id: string
          p_prepared: Json
          p_source_id: string
          p_source_table: string
          p_urgency: string
          p_why: string
        }
        Returns: Json
      }
      mcp_touch_decision: {
        Args: { p_checked_note: string; p_close_reason?: string; p_id: string }
        Returns: Json
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      nethunt_push_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      nethunt_stage_code: { Args: { p_stage: string }; Returns: string }
      next_client_send: { Args: { p_now?: string }; Returns: string }
      next_yt_id: { Args: Record<PropertyKey, never>; Returns: string }
      ops_auto_advance_stages: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      peek_next_yt_id: { Args: Record<PropertyKey, never>; Returns: string }
      promote_ai_proposal: {
        Args: { p_lead_id: string; p_version: number }
        Returns: undefined
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      reconcile_decisions: { Args: Record<PropertyKey, never>; Returns: Json }
      report_bucket_expr: {
        Args: { bucket: string; col: string }
        Returns: string
      }
      report_can_view: { Args: { _user_id: string }; Returns: boolean }
      report_exec_summary: {
        Args: {
          v_group_exprs: string[]
          v_limit: number
          v_sel: string[]
          v_view: string
          v_where_sql: string
        }
        Returns: Json
      }
      report_has_financial_access: {
        Args: { _user_id: string }
        Returns: boolean
      }
      report_period: {
        Args: { p_from: string; p_preset: string; p_to: string }
        Returns: Record<string, unknown>
      }
      report_popcount_expr: { Args: { g: string; n: number }; Returns: string }
      report_where_sql: {
        Args: {
          v_axis_expr: string
          v_from: string
          v_to: string
          v_where: string[]
        }
        Returns: string
      }
      resume_decision: { Args: { p_id: string }; Returns: undefined }
      run_report: { Args: { definition: Json }; Returns: Json }
      safe_iso_date: { Args: { p: string }; Returns: string }
      set_live_version: {
        Args: { p_lead_id: string; p_version: number }
        Returns: Json
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sync_decision_source: {
        Args: { p_row: Json; p_table: string }
        Returns: undefined
      }
      workbench_apply_auto_checklist: {
        Args: { p_rows: Json }
        Returns: undefined
      }
      workbench_set_auto_checklist: {
        Args: {
          p_item_key: string
          p_label: string
          p_lead_id: string
          p_note?: string
          p_status: string
        }
        Returns: undefined
      }
      ytb_can_edit: { Args: { _user_id: string }; Returns: boolean }
      ytb_match_chunks: {
        Args: {
          allow_confidential?: boolean
          match_count?: number
          query_embedding: string
        }
        Returns: {
          chunk_text: string
          document_id: string
          metadata: Json
          similarity: number
          title: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin"
        | "sales_agent"
        | "operations_agent"
        | "finance"
        | "b2b_manager"
        | "viewer"
      feedback_priority: "p0" | "p1" | "p2" | "p3"
      feedback_severity: "blocker" | "high" | "medium" | "low"
      feedback_status:
        | "new"
        | "triaged"
        | "in_progress"
        | "in_review"
        | "done"
        | "wont_fix"
        | "duplicate"
      feedback_type: "bug" | "improvement" | "suggestion"
      finance_action:
        | "issue_proforma"
        | "issue_fa"
        | "issue_rc"
        | "register_payment"
        | "mark_exception"
      finance_validation:
        | "pending"
        | "approved"
        | "rejected"
        | "executed"
        | "failed"
      map_source: "fse" | "experiencia" | "produto"
      payment_channel:
        | "wetravel"
        | "fareharbor_stripe"
        | "bokun"
        | "viator"
        | "getyourguide"
        | "transfer_b2b"
        | "other"
      payment_kind: "deposit" | "balance" | "full" | "addon" | "refund"
      payment_ledger_status:
        | "requested"
        | "paid_channel"
        | "invoiced"
        | "bank_received"
        | "receipt_issued"
        | "reconciled"
        | "exception"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "admin",
        "sales_agent",
        "operations_agent",
        "finance",
        "b2b_manager",
        "viewer",
      ],
      feedback_priority: ["p0", "p1", "p2", "p3"],
      feedback_severity: ["blocker", "high", "medium", "low"],
      feedback_status: [
        "new",
        "triaged",
        "in_progress",
        "in_review",
        "done",
        "wont_fix",
        "duplicate",
      ],
      feedback_type: ["bug", "improvement", "suggestion"],
      finance_action: [
        "issue_proforma",
        "issue_fa",
        "issue_rc",
        "register_payment",
        "mark_exception",
      ],
      finance_validation: [
        "pending",
        "approved",
        "rejected",
        "executed",
        "failed",
      ],
      map_source: ["fse", "experiencia", "produto"],
      payment_channel: [
        "wetravel",
        "fareharbor_stripe",
        "bokun",
        "viator",
        "getyourguide",
        "transfer_b2b",
        "other",
      ],
      payment_kind: ["deposit", "balance", "full", "addon", "refund"],
      payment_ledger_status: [
        "requested",
        "paid_channel",
        "invoiced",
        "bank_received",
        "receipt_issued",
        "reconciled",
        "exception",
      ],
    },
  },
} as const
