"use client";

import { Box } from "@chakra-ui/react";
import "./practicecard.css";
import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import useQuestionsStore from "@/src/store";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  title: string;
  subtitle: string;
  genre: string;
  children: ReactNode;
}

const PracticeCard = ({ title, subtitle, children, genre }: Props) => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const setSelectedGenre = useQuestionsStore((s) => s.setSelectedGenre);

  const handleClick = () => {
    console.log("Haanji ", isAuthenticated);

    if (!isAuthenticated) {
      router.push("/account-manage");
    } else {
      setSelectedGenre(genre);
      router.push("/home");
    }
  };

  return (
    <div className="db-cc-card">
      <div className="db-cc-title">{title}</div>
      <div className="db-cc-subtitle">{subtitle}</div>
      <Box display="flex" alignItems="center" justifyContent="center" mb="20px">
        <div className="card-circle">{children}</div>
      </Box>
      <button className="cc-card-btn" onClick={handleClick}>
        <span className="cc-btn-title">Practice Now!</span>
      </button>
    </div>
  );
};

export default PracticeCard;
