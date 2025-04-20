export class CreateTeacherDto {
  name: string;
  email: string;
  phone: string;
  balance?: number;
}

export class UpdateTeacherDto {
  name?: string;
  email?: string;
  phone?: string;
  balance?: number;
}
