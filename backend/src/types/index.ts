export interface HrUser {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export interface Employee {
  id: number;
  name: string;
  age: number;
  designation: string;
  hiring_date: string | Date;
  date_of_birth: string | Date;
  salary: number | string;
  photo_path: string | null;
  deleted_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface Attendance {
  id: number;
  employee_id: number;
  date: string | Date;
  check_in_time: string;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface AttendanceWithEmployee extends Attendance {
  employee_name: string;
  designation: string;
}

export interface AttendanceReportRow {
  employee_id: number;
  name: string;
  designation: string;
  days_present: number;
  times_late: number;
}

export interface JwtPayload {
  id: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ValidationErrorDetail[];
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  token: string;
  user: AuthUser;
}

export interface CreateEmployeeDto {
  name: string;
  age: number;
  designation: string;
  hiring_date: string;
  date_of_birth: string;
  salary: number;
  photo_path?: string | null;
}

export interface UpdateEmployeeDto {
  name?: string;
  age?: number;
  designation?: string;
  hiring_date?: string;
  date_of_birth?: string;
  salary?: number;
  photo_path?: string | null;
}

export interface EmployeeQueryDto {
  search?: string;
  page?: number;
  limit?: number;
}

export interface IdParamDto {
  id: number;
}

export interface CreateAttendanceDto {
  employee_id: number;
  date: string;
  check_in_time: string;
}

export interface UpdateAttendanceDto {
  employee_id?: number;
  date?: string;
  check_in_time?: string;
}

export interface AttendanceQueryDto {
  employee_id?: number;
  date?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface AttendanceReportQueryDto {
  month: string;
  employee_id?: number;
}
