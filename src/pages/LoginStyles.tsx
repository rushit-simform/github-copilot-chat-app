import styled from "styled-components";
import { Layout, Input, Button } from "antd";

const { Content } = Layout;

export const FullscreenLayout = styled(Layout)`
  height: 100vh;
  width: 100vw;
  align-items: center;
  justify-content: center;
`;

export const CenterContent = styled(Content)`
  text-align: center;
  margin-top: 100px;
`;

export const NameInput = styled(Input)`
  max-width: 300px;
  margin: 0 auto;
`;

export const SubmitButton = styled(Button)`
  margin-top: 16px;
`;
