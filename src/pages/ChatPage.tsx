import React, { useRef, useEffect, useState, useCallback } from "react";
import { Layout, Menu, Input, Button, List, Avatar, Spin } from "antd";
import { UserOutlined, SendOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase, typingChannel } from "../lib/supabaseClient";

import {
  RootLayout,
  CenteredLayout,
  CenterContent,
  EmptyContent,
  StyledSider,
  SidebarHeader,
  TypingText,
  ChatContent,
  MessagesScroll,
  MessageRow,
  Bubble,
  Composer,
} from "./ChatStyles";

// --- Domain types (could be shared via a types folder) ---
interface User {
  id: string;
  name: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
}

interface ChatPageProps {
  userId: string;
}

// --- Data fetching helpers ---
const fetchUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase.from("users").select("*");
  if (error) throw error;
  return data || [];
};

const fetchConversation = async (
  userId: string,
  peerId: string
): Promise<Message[]> => {
  if (!userId || !peerId) return [];
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data || []).filter(
    (msg) =>
      (msg.sender_id === userId && msg.receiver_id === peerId) ||
      (msg.sender_id === peerId && msg.receiver_id === userId)
  );
};

// --- Mutation helper ---
const insertMessage = async (message: Omit<Message, "id" | "created_at">) => {
  const { error } = await supabase.from("messages").insert([message]);
  if (error) throw error;
};

// --- Component ---
const ChatPage: React.FC<ChatPageProps> = ({ userId }) => {
  const [peerId, setPeerId] = useState<string>("");
  const [draft, setDraft] = useState("");
  const [typingPeerId, setTypingPeerId] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const qc = useQueryClient();

  // Users list
  const {
    data: users = [],
    isLoading: loadingUsers,
    error: usersError,
  } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  // Conversation messages
  const { data: messages = [], isLoading: loadingMessages } = useQuery<
    Message[]
  >({
    queryKey: ["messages", userId, peerId],
    queryFn: () => fetchConversation(userId, peerId),
    enabled: !!userId && !!peerId,
  });

  const sendMutation = useMutation({
    mutationFn: insertMessage,
    onSuccess: () => {
      setDraft("");
      qc.invalidateQueries({ queryKey: ["messages", userId, peerId] });
    },
  });

  // Real-time subscription for messages
  useEffect(() => {
    if (!userId || !peerId) return;
    const channel = supabase
      .channel("public:messages")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        () => {
          qc.invalidateQueries({ queryKey: ["messages", userId, peerId] });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, peerId, qc]);

  // Typing indicator broadcast
  const notifyTyping = useCallback(() => {
    if (!peerId) return;
    typingChannel.send({
      type: "broadcast",
      event: "typing",
      payload: { senderId: userId, receiverId: peerId },
    });
  }, [userId, peerId]);

  // Listen for typing broadcast
  useEffect(() => {
    const handler = (payload: { senderId: string; receiverId: string }) => {
      if (payload.senderId !== userId && payload.receiverId === userId) {
        setTypingPeerId(payload.senderId);
        window.setTimeout(() => setTypingPeerId(""), 1500);
      }
    };
    // Correct signature for broadcast events in supabase-js v2
    typingChannel
      .on("broadcast", { event: "typing" }, (payload) => {
        // payload.payload holds the custom data
        if (payload?.payload)
          handler(payload.payload as { senderId: string; receiverId: string });
      })
      .subscribe();
    return () => {
      typingChannel.unsubscribe();
    };
  }, [userId]);

  // Auto-scroll when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Derived data
  const peers = users.filter((u) => u.id !== userId);

  const handleSend = () => {
    if (!draft.trim() || !peerId) return;
    sendMutation.mutate({
      sender_id: userId,
      receiver_id: peerId,
      content: draft.trim(),
    });
  };
  if (loadingUsers) {
    return (
      <CenteredLayout>
        <CenterContent>
          <Spin />
        </CenterContent>
      </CenteredLayout>
    );
  }

  if (usersError) {
    return <div style={{ padding: 32 }}>Failed to load users.</div>;
  }

  if (!users.length) {
    return (
      <CenteredLayout>
        <EmptyContent>
          <h2>No users found</h2>
          <p>Add users to the Supabase 'users' table to begin.</p>
        </EmptyContent>
      </CenteredLayout>
    );
  }

  return (
    <RootLayout>
      <StyledSider width={250}>
        <SidebarHeader>Chats</SidebarHeader>
        <Menu mode="inline" selectedKeys={[peerId]}>
          {peers.map((u) => (
            <Menu.Item key={u.id} onClick={() => setPeerId(u.id)}>
              <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
              {u.name}
              {typingPeerId === u.id && <TypingText>typing...</TypingText>}
            </Menu.Item>
          ))}
        </Menu>
      </StyledSider>
      <Layout>
        <ChatContent>
          <MessagesScroll>
            {loadingMessages ? (
              <Spin />
            ) : (
              <List
                dataSource={messages}
                renderItem={(msg) => (
                  <MessageRow $mine={msg.sender_id === userId}>
                    <Bubble $mine={msg.sender_id === userId}>
                      {msg.content}
                    </Bubble>
                  </MessageRow>
                )}
              />
            )}
            <div ref={messagesEndRef} />
          </MessagesScroll>
          <Composer>
            <Input
              value={draft}
              disabled={!peerId}
              placeholder={
                peerId ? "Type a message..." : "Select a user to start chatting"
              }
              onChange={(e) => {
                setDraft(e.target.value);
                notifyTyping();
              }}
              onPressEnter={handleSend}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              disabled={!draft.trim() || !peerId}
              loading={sendMutation.isPending}
              onClick={handleSend}
            >
              Send
            </Button>
          </Composer>
        </ChatContent>
      </Layout>
    </RootLayout>
  );
};

export default ChatPage;
