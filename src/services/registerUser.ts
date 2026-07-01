import axios from 'axios';
import { UserFormData } from '../models/Signup';

const registerUser = async (userData: UserFormData) => {
  try {
    const response = await axios.post('/api/users', userData);
    return response.data;
  } catch (error) {
    return error;
  }
};

export default registerUser;
