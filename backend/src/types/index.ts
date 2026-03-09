export interface Account {
  id: number;
  account_uid: string;
  hash: string;
  public_key: string;
  private_key: string;
  iv: string;
  salt: string;
  is_active: boolean;
  is_completed: boolean;
  created_at: Date;
  last_login?: Date | null;
  updated_at: Date;
}

export interface AccountSettings {
  id: number;
  account_id: number;
  show_animations: boolean;
  theme: string;
  notification_new_grade: boolean;
  notification_new_login: boolean;
  notification_account_activity: boolean;
  max_providers: number;
  language: string;
  timezone: string;
  created_at: Date;
  updated_at: Date;
}

export interface AccountNotification {
  id: number;
  account_id: number;
  type: string;
  title: string;
  message: string;
  data?: string | null;
  is_read: boolean;
  is_important: boolean;
  expires_at?: Date | null;
  created_at: Date;
}

export interface AccountProvider {
  id: number;
  account_id: number;
  platform_name: string;
  platform_user_id: string;
  platform_access_token?: string | null;
  platform_refresh_token?: string | null;
  token_expires_at?: Date | null;
  platform_data?: string | null;
  is_primary: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: number;
  session_uid: string;
  account_id: number;
  token: string;
  expires_at: Date;
  created_at: Date;
  is_active: boolean;
}

export interface LoginAttempt {
  id: number;
  account_id?: number | null;
  token: string;
  verification_code?: string | null;
  status: "pending" | "confirmed";
  provider_id?: number | null;
  session_id?: number | null;
  expires_at: Date;
  created_at: Date;
}

export interface College {
  id: number;
  college_uid: string;
  college_name: string;
  description?: string | null;
  logo_url?: string | null;
  is_active: boolean;
  bot_url?: string | null;
  api_key?: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Group {
  id: number;
  group_uid: string;
  group_name?: string | null;
  group_type?: string | null;
  college_id?: number | null;
  group_key_server: string;
  group_key_iv: string;
  schedule_read_token?: string | null;
  schedule_write_token?: string | null;
  description?: string | null;
  academic_year?: number | null;
  semester?: number | null;
  is_active: boolean;
  is_archived: boolean;
  max_students: number;
  settings?: string | null;
  created_at: Date;
  updated_at: Date;
  archived_at?: Date | null;
}

export interface GroupAccount {
  id: number;
  account_id: number;
  group_id: number;
  joined_at: Date;
  invitation_token?: string | null;
  invitation_expires_at?: Date | null;
}

export interface Subgroup {
  id: number;
  group_id: number;
  subgroup_uid: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at: Date;
}

export interface GroupStudent {
  id: number;
  group_id: number;
  account_id?: number | null;
  student_uid: string;
  moderator_group_key: string;
  grade_key: string;
  moderator_grade_key: string;
  moderator_grade_iv: string;
  schedule_read_key?: string | null;
  schedule_write_key?: string | null;
  allowed_students?: string | null;
  joinHash?: string | null;
  subgroup_id?: number | null;
  is_moderator: boolean;
  is_active: boolean;
  permissions?: string | null;
  metadata?: string | null;
  status: string;
  added_at: Date;
  removed_at?: Date | null;
}

export interface PublicDiscipline {
  id: number;
  name: string;
  description?: string | null;
  category?: string | null;
  created_by?: number | null;
}

export interface GroupDiscipline {
  id: number;
  group_id: number;
  discipline_ref?: number | null;
  discipline_uid: string;
  name: string;
  description?: string | null;
  hours_total?: number | null;
  hours_lecture?: number | null;
  hours_practice?: number | null;
  is_active: boolean;
}

export interface Grade {
  id: number;
  grade_uid: string;
  student_id: number;
  group_id: number;
  discipline_id: number;
  grade_value: number;
  grade_type: number;
  date?: Date | null;
  created_by: number;
  created_at: Date;
}

export interface Schedule {
  id: number;
  schedule_uid: string;
  group_id: number;
  platform_name: string;
  url?: string | null;
  schedule_data: string;
  schedule_template?: string | null;
  version: number;
  is_active: boolean;
  sync_enabled: boolean;
  last_sync_at?: Date | null;
  sync_error?: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface GroupDocument {
  id: number;
  document_uid: string;
  student_id: number;
  document_type: string;
  description?: string | null;
  status: string;
  start_date?: Date | null;
  end_date?: Date | null;
  created_by: number;
  approved_by?: number | null;
  approved_at?: Date | null;
  created_at: Date;
}

export interface GroupRequest {
  id: number;
  request_uid: string;
  document_id?: number | null;
  request_type: string;
  payload?: string | null;
  status: string;
  created_by: number;
  created_at: Date;
}

export interface AuditLog {
  id: number;
  account_id?: number | null;
  action_type: string;
  entity_type?: string | null;
  entity_id?: string | null;
  details?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: Date;
}

export interface BackupCode {
  id: number;
  account_id: number;
  code_hash: string;
  is_used: boolean;
  used_at?: Date | null;
  expires_at?: Date | null;
  created_at: Date;
}

export interface Invite {
  id: number;
  group_id: number;
  token: string;
  salt: string;
  code: string;
  expires_at: Date;
  created_at: Date;
  current_uses: number;
  max_uses: number;
  is_active: boolean;
}

export interface ConfirmTokenResponse {
  confirmed: boolean;
  token?: string;
  message?: string;
}