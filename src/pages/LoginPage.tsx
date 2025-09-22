import React, { useState } from "react";
import {
  FullscreenLayout,
  CenterContent,
  NameInput,
  SubmitButton,
} from "./LoginStyles";

interface LoginPageProps {
  onLogin: (name: string) => Promise<void>;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [loginName, setLoginName] = useState("");

  const submit = () => {
    const trimmed = loginName.trim();
    if (trimmed) onLogin(trimmed);
  };

  return (
    <FullscreenLayout>
      <CenterContent>
        <h2>Login</h2>
        <NameInput
          placeholder="Enter your name"
          value={loginName}
          onChange={(e) => setLoginName(e.target.value)}
          onPressEnter={submit}
        />
        <SubmitButton
          type="primary"
          onClick={submit}
          disabled={!loginName.trim()}
        >
          Login
        </SubmitButton>
      </CenterContent>
    </FullscreenLayout>
  );
};

export default LoginPage;
