import { registerUser, getAllUsers } from '../controllers/userController';

export const userRoutes = {
  'POST /register': async (req: Request) => {
    const data = await req.json();
    return await registerUser(data);
  },

  'GET /users': async () => {
    return await getAllUsers();
  },
}; 