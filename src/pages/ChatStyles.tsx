import styled from "styled-components";
import { Layout, List } from "antd";

const { Sider, Content } = Layout;

// Root wrapper for chat page
export const RootLayout = styled(Layout)`
  height: 100vh;
  width: 100vw;
`;

// Centered layout for loading / empty states
export const CenteredLayout = styled(Layout)`
  height: 100vh;
  width: 100vw;
  align-items: center;
  justify-content: center;
`;

export const CenterContent = styled(Content)`
  text-align: center;
`;

export const EmptyContent = styled(Content)`
  text-align: center;
  margin-top: 100px;
`;

export const StyledSider = styled(Sider)`
  background: #fff !important;
  border-right: 1px solid #eee;
`;

export const SidebarHeader = styled.div`
  padding: 16px;
  font-weight: 600;
  font-size: 18px;
`;

export const TypingText = styled.span`
  margin-left: 8px;
  color: #1890ff;
  font-size: 12px;
`;

export const ChatContent = styled(Content)`
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 100%;
`;

export const MessagesScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  margin-bottom: 16px;
`;

export const MessageRow = styled(List.Item)<{ $mine: boolean }>`
  display: flex; /* ensure flex container */
  width: 100%; /* span full width so justify-content works */
  padding: 4px 0 !important; /* tighter vertical spacing */
  border: none !important;
  justify-content: ${(p) => (p.$mine ? "flex-end" : "flex-start")};
`;

export const Bubble = styled.div<{ $mine: boolean }>`
  background: ${(p) => (p.$mine ? "#e6f7ff" : "#fafafa")};
  padding: 8px 10px;
  border-radius: 8px;
  max-width: 420px;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 14px;
  margin-left: ${(p) => (p.$mine ? "auto" : "0")}; /* fallback alignment */
  align-self: ${(p) => (p.$mine ? "flex-end" : "flex-start")};
`;

export const Composer = styled.div`
  display: flex;
  gap: 8px;
`;
