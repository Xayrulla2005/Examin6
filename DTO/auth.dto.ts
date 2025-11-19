export interface RegisterDTO {
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface ForgetPasswordDTO {
  email: string;
}

export interface ChangePasswordDTO {
  oldPassword: string;
  newPassword: string;
}
