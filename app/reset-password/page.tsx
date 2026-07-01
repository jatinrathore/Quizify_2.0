"use client";

import {
  InputGroup,
  Input,
  InputRightElement,
  Button,
  Image,
  Text,
  Spinner,
  Center,
} from "@chakra-ui/react";
import axios from "axios";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import NavBar from "@/components/NavBar";
import GitFooter from "@/components/GitFooter";
import "./resetpassword.css";

const ResetPasswordContent = () => {
  const [show, setShow] = useState(false);
  const [confirmShow, setConfirmShow] = useState(false);
  const [inputFields, setInputFields] = useState({
    password: "",
    confirmPassword: "",
  });

  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const id = searchParams.get("id");

  function validatePassword(password: string) {
    const emailRegex = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}$/;
    return emailRegex.test(password);
  }

  const showErrorAlert = (message: string) => {
    toast.warn(message, {
      style: { backgroundColor: "#F24C3D" },
      toastId: "customId",
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleClick = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    e.preventDefault();

    if (!validatePassword(inputFields.password))
      return showErrorAlert(
        "Password should be at least 8 characters, including at least one capital letter and one numeric or special character."
      );

    if (inputFields.password !== inputFields.confirmPassword)
      return showErrorAlert(
        "The password and confirm password fields must match."
      );

    try {
      const { data } = await axios.post(
        `/api/users/reset-password?token=${token}&id=${id}`,
        {
          password: inputFields.password,
        }
      );

      if (data.response.status === 200) {
        setInputFields({
          password: "",
          confirmPassword: "",
        });
        return toast.info(
          "Password changed successfully. Please close this tab and Login!"
        );
      }
    } catch (error) {
      console.error("Error in reset password component", error);
      if (
        axios.isAxiosError(error) &&
        error.response &&
        error.response.data === "New password must be different!"
      ) {
        showErrorAlert("New password must be different!");
      } else {
        showErrorAlert(
          "Oops! Something went wrong. Please double-check your OTP and try again."
        );
      }
    }
  };

  return (
    <>
      <NavBar />
      <div className="rp-outer-container">
        <div className="rp-grid">
          <div className="rp-details-box">
            <Text className="rp-box-heading">Reset your password!</Text>

            <label className="rp-box-label">Password*</label>
            <InputGroup size="md">
              <Input
                pr="4.5rem"
                type={show ? "text" : "password"}
                placeholder="Ex : Abc@1234"
                focusBorderColor="purple.400"
                name="password"
                value={inputFields.password}
                onChange={handleChange}
                className="rp-box-input"
              />
              <InputRightElement width="4.5rem">
                <Button h="1.75rem" size="sm" onClick={() => setShow(!show)}>
                  {show ? "Hide" : "Show"}
                </Button>
              </InputRightElement>
            </InputGroup>

            <label className="rp-box-label">Confirm Password*</label>
            <InputGroup>
              <Input
                pr="4.5rem"
                type={confirmShow ? "text" : "password"}
                placeholder="same as password"
                focusBorderColor="purple.400"
                name="confirmPassword"
                value={inputFields.confirmPassword}
                onChange={handleChange}
                className="rp-box-input"
              />
              <InputRightElement width="4.5rem">
                <Button
                  h="1.75rem"
                  size="sm"
                  onClick={() => setConfirmShow(!confirmShow)}
                >
                  {confirmShow ? "Hide" : "Show"}
                </Button>
              </InputRightElement>
            </InputGroup>
            <button onClick={handleClick} className="rp-custom-btn">
              Reset Password
            </button>
          </div>
          <div className="rp-img-box">
            <Image
              src="/assets/password-reset-2.gif"
              alt="reset password logo"
              style={{ borderRadius: "10px", marginTop: "30px" }}
            />
          </div>
        </div>
      </div>
      <GitFooter />
    </>
  );
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <Center h="100vh">
          <Spinner size="xl" thickness="4px" color="violet" />
        </Center>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
