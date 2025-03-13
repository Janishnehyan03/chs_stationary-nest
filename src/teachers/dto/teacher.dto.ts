export class CreateTeacherDto {
  name: string;
 email: string;
  phone: string;
}

export class UpdateTeacherDto {
  name?: string;
  email?: string;
  phone?: string;
}
