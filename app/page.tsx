"use client";

import { Text, Spinner, Center } from "@chakra-ui/react";
import GitFooter from "@/components/GitFooter";
import NavBar from "@/components/NavBar";
import { TbBrandCss3 } from "react-icons/tb";
import { BiWorld } from "react-icons/bi";
import { GiBrain } from "react-icons/gi";
import { FaJava } from "react-icons/fa6";
import { TbBrandJavascript } from "react-icons/tb";
import { SiCplusplus } from "react-icons/si";
import { TbFileTypeHtml } from "react-icons/tb";
import { RiEnglishInput } from "react-icons/ri";
import QuizCarousel from "@/components/QuizCarousel";
import "./dashboardpage.css";
import PracticeCard from "@/components/PracticeCard";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "react-toastify";
import { useEffect, Suspense } from "react";

const DashboardContent = () => {
  const { login } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      login(token);
      toast.info("Logged in successfully!");
      router.replace("/");
    }
  }, [searchParams, login, router]);

  return (
    <div>
      <NavBar />
      <div className="db-outer-container">
        <div className="db-inner-container">
          <div className="db-heading-box">
            <Text className="db-title">
              Welcome to Quizify - A learning platform
            </Text>
            <Text className="db-subtitle">
              Sharpen skills with interview MCQs on diverse topics and test
              knowledge with timed quizzes.
            </Text>
          </div>
          <div className="db-quiz-carousel">
            <div className="db-qc-container">
              <QuizCarousel />
            </div>
          </div>
        </div>
        <div className="inner-container-two">
          <div className="db-categories">
            <Text>Explore Practice Topics</Text>
          </div>
          <div className="db-cards-container">
            <PracticeCard
              title="Java"
              subtitle="Ready to sharpen your Java skills? Start now!"
              genre="java"
            >
              <FaJava fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="JavaScript"
              subtitle="JavaScript mastery starts here. Dive in now!"
              genre="javascript"
            >
              <TbBrandJavascript fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="C++"
              subtitle="Start your C++ journey today! Let's begin."
              genre="c++"
            >
              <SiCplusplus fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="English"
              subtitle="Enhance your English fluency! Practice now!"
              genre="english"
            >
              <RiEnglishInput fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="General"
              subtitle="Expand your knowledge with engaging GK Qus."
              genre="general knowledge"
            >
              <BiWorld fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="Aptitude"
              subtitle="Boost your aptitude skills with practice Qus."
              genre="aptitude"
            >
              <GiBrain fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="HTML"
              subtitle="Unlock HTML's power with hands-on practice!"
              genre="html"
            >
              <TbFileTypeHtml fontSize="40px" />
            </PracticeCard>
            <PracticeCard
              title="CSS"
              subtitle="Level up your CSS skills with practice!"
              genre="css"
            >
              <TbBrandCss3 fontSize="40px" />
            </PracticeCard>
          </div>
        </div>
      </div>
      <GitFooter />
    </div>
  );
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <Center h="100vh">
          <Spinner size="xl" thickness="4px" color="violet" />
        </Center>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
