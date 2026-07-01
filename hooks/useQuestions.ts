import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import useQuestionsStore from "@/src/store";
import QuestionsType from "@/src/models/Questions";
import { TokenManager } from "@/src/services/handleToken";

interface FetchResponseType {
  questions: QuestionsType[];
  totalPages: number;
}

const useQuestions = () => {
  const { selectedGenre, page, pageSize } = useQuestionsStore();

  return useQuery({
    queryKey: ["questions", page, pageSize, selectedGenre],
    queryFn: async () => {
      const token = TokenManager.getToken();
      const res = await axios.get<FetchResponseType>("/api/questions", {
        params: {
          page: page,
          pageSize: pageSize,
          topicName: selectedGenre,
        },
        headers: {
          "Authorization": `Bearer ${token}`,
        }
      });

      return res.data;
    },
    staleTime: 24 * 60 * 60 * 1000,
  });
};

export default useQuestions;
