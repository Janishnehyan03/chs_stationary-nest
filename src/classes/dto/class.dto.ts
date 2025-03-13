export class CreateClassDto {
  name: number;
  section?: string;
  teacher?: string; // ObjectId reference as a string
}

export class UpdateClassDto {
  name?: number;
  section?: string;
  teacher?: string;
}
