export type LoginReq = {
  email: string;
  password: string;
};

export type UserInfo = {
  id: number;
  email: string;
  name: string;
  mobileNumber: string;
  role: 'USER' | 'ADMIN';
};
