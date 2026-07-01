import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import QuestionsType from "@/src/models/Questions";
import { TokenManager } from "@/src/services/handleToken";

interface FetchResponseType {
  data: QuestionsType[];
  success: boolean;
}

const useQuizQuestions = (endpoint: string) => {
  return useQuery({
    queryKey: ["quiz-question", endpoint],
    queryFn: async () => {
      const token = TokenManager.getToken();
      const res = await axios.get<FetchResponseType>(`/api/questions/quiz/${endpoint}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        }
      });

      return res.data;
    },
    staleTime: 24 * 60 * 60 * 1000, //24h
  });
};

export default useQuizQuestions;
