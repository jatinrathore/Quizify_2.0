import axios from 'axios';
import { LoginFormData } from '../models/Login';

const loginUser = async (userData: LoginFormData) => {
  try {
    const { data: res } = await axios.post('/api/auth', userData, {
      withCredentials: true,
    });
    return res;
  } catch (error) {
    return error;
  }
};

export default loginUser;
