export type MockUser = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  avatar: string;
};

export const MOCK_USERS: MockUser[] = [
  {
    id: 1,
    name: 'Aryan',
    email: 'aryan@carbonsuchak.dev',
    password: 'aryan123',
    role: 'founder',
    avatar: 'A',
  },
  {
    id: 2,
    name: 'Mira',
    email: 'mira@carbonsuchak.dev',
    password: 'mira123',
    role: 'student',
    avatar: 'M',
  },
  {
    id: 3,
    name: 'Rohan',
    email: 'rohan@carbonsuchak.dev',
    password: 'rohan123',
    role: 'developer',
    avatar: 'R',
  },
  {
    id: 4,
    name: 'Aanya',
    email: 'aanya@carbonsuchak.dev',
    password: 'aanya123',
    role: 'eco-lead',
    avatar: 'N',
  },
];
