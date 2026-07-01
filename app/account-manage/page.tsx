"use client";

import NavBar from "@/components/NavBar";
import GitFooter from "@/components/GitFooter";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import SignInSignUpForm from "@/components/SignInSignUpForm";
import { useAuth } from "@/hooks/useAuth";

const AccountManagePage = () => {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/home");
    }
  }, [isAuthenticated, loading, router]);

  return (
    <>
      <NavBar />
      <SignInSignUpForm />
      <GitFooter />
    </>
  );
};

export default AccountManagePage;
